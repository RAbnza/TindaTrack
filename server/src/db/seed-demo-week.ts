/*
 * Gives the live demo a week of sales, so its dashboard has something to show.
 *
 * The app always records a sale as happening now, so earlier days can only be
 * filled in here. Each of the last 7 days without a sale gets some, made from
 * the products already in the store. A delivery dated just before them brings
 * in exactly what they sell, so today's stock counts don't change.
 *
 * Run it again whenever the demo looks empty. Days with sales are left alone.
 *
 *   server/.env.demo   DEMO_DATABASE_URL="postgresql://..."
 *   npm run db:demo:week --workspace server
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";

import {
  PaymentMethod,
  Prisma,
  PrismaClient,
  StockMovementType,
  UserRole,
} from "../../generated/prisma/client.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const DAYS = 7;

/** When customers come by, in minutes after midnight. Busy at 7, noon and 5. */
const VISITS = [
  395, 420, 440, 465, 530, 610, 690, 715, 735, 790, 880, 960, 1010, 1035,
  1060, 1110, 1190,
];

/** The date in Manila, as 2026-12-28. */
const manilaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Manila",
}).format;

/** Midnight in Manila, `daysAgo` days back. */
function startOfDay(now: Date, daysAgo: number): Date {
  return new Date(
    new Date(`${manilaDate(now)}T00:00:00+08:00`).getTime() - daysAgo * DAY_MS,
  );
}

/** Repeatable "random" numbers from 0 up to 1. */
function randomFrom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

type Line = { productId: number; quantity: number; unitPrice: Prisma.Decimal };
type PlannedSale = { at: Date; method: PaymentMethod; lines: Line[] };

function planDay(
  start: Date,
  now: Date,
  products: Array<{ id: number; sellingPrice: Prisma.Decimal }>,
): PlannedSale[] {
  const random = randomFrom(Math.floor(start.getTime() / DAY_MS) * 7919);
  const skip = 0.15 + random() * 0.35;

  return VISITS.flatMap((minute) => {
    const at = new Date(
      start.getTime() + (minute + Math.floor(random() * 15)) * 60_000,
    );
    if (random() < skip || at >= now) return [];

    const picked = new Map<number, Line>();
    const size = 1 + Math.floor(random() * 4);
    for (let i = 0; i < size; i += 1) {
      const product = products[Math.floor(random() * products.length)]!;
      // People buy several of the cheap things and one of the dear ones.
      const most = product.sellingPrice.lt(12)
        ? 6
        : product.sellingPrice.lt(30)
          ? 3
          : 1;
      picked.set(product.id, {
        productId: product.id,
        quantity: 1 + Math.floor(random() * most),
        unitPrice: product.sellingPrice,
      });
    }
    const roll = random();
    const method =
      roll < 0.65
        ? PaymentMethod.CASH
        : roll < 0.9
          ? PaymentMethod.GCASH
          : PaymentMethod.MAYA;
    return [{ at, method, lines: [...picked.values()] }];
  });
}

async function main(): Promise<void> {
  config({ path: ".env.demo", quiet: true });
  // Its own variable, so the everyday DATABASE_URL can't be filled by mistake.
  const connectionString = process.env.DEMO_DATABASE_URL;
  if (!connectionString) {
    throw new Error("Set DEMO_DATABASE_URL in server/.env.demo first.");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  try {
    console.log(await prisma.$transaction(fillWeek, { timeout: 120_000 }));
  } finally {
    await prisma.$disconnect();
  }
}

async function fillWeek(tx: Prisma.TransactionClient): Promise<string> {
  const now = new Date();
  const [owner, staff, supplier, products] = await Promise.all([
    tx.user.findFirst({ where: { role: UserRole.OWNER, active: true } }),
    tx.user.findFirst({ where: { role: UserRole.STAFF, active: true } }),
    tx.supplier.findFirst({ where: { active: true }, orderBy: { id: "desc" } }),
    tx.product.findMany({
      where: { active: true, category: { not: null } },
      orderBy: { id: "asc" },
    }),
  ]);
  if (!owner || !supplier || products.length === 0) {
    throw new Error("Add an owner, a supplier and some products first.");
  }

  // Visitors shouldn't be greeted by an email address.
  if (owner.name === owner.email) {
    await tx.user.update({
      where: { id: owner.id },
      data: { name: "Store Owner" },
    });
  }

  const sales: PlannedSale[] = [];
  for (let daysAgo = DAYS - 1; daysAgo >= 0; daysAgo -= 1) {
    const start = startOfDay(now, daysAgo);
    const recorded = await tx.sale.count({
      where: {
        createdAt: { gte: start, lt: new Date(start.getTime() + DAY_MS) },
      },
    });
    if (recorded === 0) sales.push(...planDay(start, now, products));
  }
  const first = sales[0];
  if (!first) return "Every day this week already has sales. Nothing added.";

  const needed = new Map<number, number>();
  for (const { lines } of sales) {
    for (const { productId, quantity } of lines) {
      needed.set(productId, (needed.get(productId) ?? 0) + quantity);
    }
  }

  const receivedAt = new Date(first.at.getTime() - 20 * 60_000);
  const receipt = await tx.stockReceipt.create({
    data: {
      supplierId: supplier.id,
      referenceNo: `DEMO-${manilaDate(receivedAt)}`,
      receivedBy: owner.id,
      receivedAt,
    },
  });
  for (const product of products) {
    const quantity = needed.get(product.id);
    if (!quantity) continue;
    const item = await tx.stockReceiptItem.create({
      data: {
        receiptId: receipt.id,
        productId: product.id,
        quantity,
        unitCost: product.sellingPrice.mul("0.8").toDecimalPlaces(2),
      },
    });
    await tx.stockMovement.create({
      data: {
        productId: product.id,
        type: StockMovementType.RECEIPT,
        quantityDelta: quantity,
        stockReceiptItemId: item.id,
        actorId: owner.id,
        createdAt: receivedAt,
      },
    });
  }
  await tx.auditLog.create({
    data: {
      actorId: owner.id,
      action: "STOCK_RECEIPT_CREATED",
      entityType: "StockReceipt",
      entityId: receipt.id,
      metadata: {
        supplierId: supplier.id,
        referenceNo: receipt.referenceNo,
        itemCount: needed.size,
      },
      createdAt: receivedAt,
    },
  });

  for (const [index, { at, method, lines }] of sales.entries()) {
    const actorId = staff && index % 4 !== 0 ? staff.id : owner.id;
    const totalAmount = lines.reduce(
      (sum, line) => sum.add(line.unitPrice.mul(line.quantity)),
      new Prisma.Decimal(0),
    );
    const sale = await tx.sale.create({
      data: {
        recordedBy: actorId,
        paymentMethod: method,
        totalAmount,
        createdAt: at,
      },
    });
    for (const { productId, quantity, unitPrice } of lines) {
      const item = await tx.saleItem.create({
        data: {
          saleId: sale.id,
          productId,
          quantity,
          unitPrice,
          lineTotal: unitPrice.mul(quantity),
        },
      });
      await tx.stockMovement.create({
        data: {
          productId,
          type: StockMovementType.SALE,
          quantityDelta: -quantity,
          saleItemId: item.id,
          actorId,
          createdAt: at,
        },
      });
    }
    await tx.auditLog.create({
      data: {
        actorId,
        action: "SALE_CREATED",
        entityType: "Sale",
        entityId: sale.id,
        metadata: {
          totalAmount: totalAmount.toString(),
          paymentMethod: method,
          itemCount: lines.length,
        },
        createdAt: at,
      },
    });
  }
  return `Added ${sales.length} sales and one delivery, from ${manilaDate(receivedAt)} on.`;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
