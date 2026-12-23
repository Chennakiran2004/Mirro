import styled from 'styled-components'

export const Wrapper = styled.div`
  display: contents;

  ${({ theme }) => theme.media.phone} {
    position: relative;
    order: 1;
    display: inline-flex;
  }
`

export const Toggle = styled.button`
  display: none;

  ${({ theme }) => theme.media.phone} {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: ${({ theme }) => theme.sizes.control};
    height: 36px;
    background: transparent;
    color: ${({ theme }) => theme.colors.onInk};
    border: 1px solid ${({ theme }) => theme.colors.borderOnInk};
    border-radius: ${({ theme }) => theme.radii.md};
    font-size: 20px;
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    line-height: 1;
    cursor: pointer;
  }
`

export const Items = styled.div<{ $isOpen: boolean }>`
  display: contents;

  ${({ theme }) => theme.media.phone} {
    position: absolute;
    right: 0;
    top: calc(100% + ${({ theme }) => theme.space.sm});
    z-index: 30;
    display: ${({ $isOpen }) => ($isOpen ? 'flex' : 'none')};
    flex-direction: column;
    align-items: stretch;
    gap: ${({ theme }) => theme.space.sm};
    min-width: 200px;
    padding: ${({ theme }) => theme.space.md};
    background: ${({ theme }) => theme.colors.ink};
    border: 1px solid ${({ theme }) => theme.colors.borderOnInk};
    border-radius: ${({ theme }) => theme.radii.md};
    box-shadow: 3px 3px 0 ${({ theme }) => theme.colors.accent};
  }
`
