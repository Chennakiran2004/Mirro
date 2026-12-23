import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'

import { Items, Toggle, Wrapper } from './OverflowMenu.styles'

type OverflowMenuProps = {
  label: string
  children: ReactNode
}

export const OverflowMenu = (props: OverflowMenuProps) => {
  const { label, children } = props

  const wrapperRef = useRef<HTMLDivElement>(null)

  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isOpen])

  const handleItemClick = (event: MouseEvent<HTMLDivElement>) => {
    const opensSubmenu = (event.target as HTMLElement).closest('[aria-haspopup], [aria-expanded]')

    if (!opensSubmenu) {
      setIsOpen(false)
    }
  }

  const renderToggle = () => (
    <Toggle
      type="button"
      aria-label={label}
      aria-expanded={isOpen}
      onClick={() => setIsOpen((current) => !current)}
    >
      ⋯
    </Toggle>
  )

  return (
    <Wrapper ref={wrapperRef}>
      {renderToggle()}
      <Items $isOpen={isOpen} onClick={handleItemClick}>
        {children}
      </Items>
    </Wrapper>
  )
}
