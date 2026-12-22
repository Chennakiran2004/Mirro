import { Link } from 'react-router-dom'
import styled, { css } from 'styled-components'

export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.space.lg};
  background: rgba(17, 17, 17, 0.72);
`

export const Panel = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 1040px;
  max-height: 100%;
  overflow: auto;
  background: ${({ theme }) => theme.colors.paper};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: 6px;
  box-shadow: 10px 10px 0 ${({ theme }) => theme.colors.accent};
`

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md} 18px;
  border-bottom: ${({ theme }) => theme.borders.ink};
`

export const Title = styled.h2`
  margin: 0;
  font-size: 18px;
  font-weight: 700;
`

export const CloseButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.sizes.control};
  height: ${({ theme }) => theme.sizes.control};
  background: ${({ theme }) => theme.colors.paper};
  color: ${({ theme }) => theme.colors.ink};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceHover};
  }
`

export const Video = styled.video`
  display: block;
  width: 100%;
  max-height: 70vh;
  aspect-ratio: 16 / 9;
  background: ${({ theme }) => theme.colors.ink};
`

export const Footer = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.md} 18px;
  border-top: ${({ theme }) => theme.borders.ink};
`

export const Hint = styled.p`
  margin: 0;
  font-size: 15px;
  color: ${({ theme }) => theme.colors.muted};
`

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.md};
`

const footerLink = css`
  display: inline-flex;
  align-items: center;
  min-height: ${({ theme }) => theme.sizes.control};
  padding: 0 ${({ theme }) => theme.space.lg};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 15px;
  text-decoration: none;
`

export const BoardLink = styled(Link)`
  ${footerLink}
  font-weight: ${({ theme }) => theme.fontWeights.semibold};

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceHover};
  }
`

export const StartButton = styled.button`
  ${footerLink}
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.ink};
  font-family: inherit;
  font-weight: 700;
  cursor: pointer;
`
