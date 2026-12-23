import { Link } from 'react-router-dom'
import styled from 'styled-components'

export const Page = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

export const Workspace = styled.main`
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
`

export const Notice = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.space.lg};
  left: 50%;
  transform: translateX(-50%);
  z-index: 5;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg};
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.onInk};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};

  ${({ theme }) => theme.media.phone} {
    top: 60px;
    flex-wrap: wrap;
    justify-content: center;
    width: max-content;
    max-width: calc(100% - ${({ theme }) => theme.space.lg});
    white-space: normal;
    text-align: center;
  }
`

export const NoticeLink = styled(Link)`
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.ink};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  text-decoration: none;
`

export const NoticeButton = styled.button`
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.ink};
  border: none;
  border-radius: ${({ theme }) => theme.radii.sm};
  font-family: inherit;
  font-size: inherit;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;
`

export const RequestBadge = styled.span`
  min-width: 20px;
  padding: 0 6px;
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.onInk};
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  line-height: 20px;
  text-align: center;
`

export const StatusPage = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.lg};
  padding: ${({ theme }) => theme.space.xl};
  text-align: center;
`

export const StatusTitle = styled.h1`
  margin: 0;
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`

export const StatusText = styled.p`
  margin: 0;
  max-width: 420px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.muted};
`

export const PhoneHistory = styled.div`
  display: none;

  ${({ theme }) => theme.media.phone} {
    position: absolute;
    right: ${({ theme }) => theme.space.sm};
    bottom: 68px;
    z-index: 5;
    display: flex;
    padding: ${({ theme }) => theme.space.xs};
    background: ${({ theme }) => theme.colors.ink};
    border-radius: ${({ theme }) => theme.radii.md};
  }
`
