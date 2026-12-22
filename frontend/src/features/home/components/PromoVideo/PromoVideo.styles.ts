import styled from 'styled-components'

export const Frame = styled.div`
  position: relative;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.paper};
  border: ${({ theme }) => theme.borders.ink};
  border-radius: 6px;
  box-shadow: 10px 10px 0 ${({ theme }) => theme.colors.ink};
`

export const Video = styled.video`
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
`

export const ToggleButton = styled.button`
  position: absolute;
  right: 14px;
  bottom: 14px;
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
