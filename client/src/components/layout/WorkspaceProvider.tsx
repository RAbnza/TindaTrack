import { useRef, useState, type ReactNode } from 'react'
import { WorkspaceContext, type WorkspaceProduct } from './workspace-context'

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [selectedProduct, setSelectedProduct] = useState<WorkspaceProduct | null>(null)
  const [inspectorOpen, setInspectorOpen] = useState(false)
  const [summaryTarget, setSummaryTarget] = useState<HTMLDivElement | null>(null)

  // The button that opened the details, to give focus back to.
  const opener = useRef<Element | null>(null)

  function selectProduct(product: WorkspaceProduct) {
    opener.current = document.activeElement
    setSelectedProduct(product)
    if (!window.matchMedia('(min-width: 1280px)').matches) {
      setInspectorOpen(true)
    }
  }

  function clearSelection() {
    setSelectedProduct(null)
    setInspectorOpen(false)
    if (opener.current instanceof HTMLElement) opener.current.focus()
  }

  return (
    <WorkspaceContext.Provider value={{
      selectedProduct,
      selectProduct,
      clearSelection,
      inspectorOpen,
      setInspectorOpen,
      summaryTarget,
      setSummaryTarget,
    }}>
      {children}
    </WorkspaceContext.Provider>
  )
}
