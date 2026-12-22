import styled, { css } from 'styled-components'

export const Container = styled.div`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding-left: 32px;
  padding-right: 32px;
`

export const SectionHeading = styled.h2`
  margin: 0;
  font-size: clamp(32px, 4vw, 52px);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.02em;
`

export const actionLink = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 56px;
  padding: 0 28px;
  border: ${({ theme }) => theme.borders.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 17px;
  text-decoration: none;
  transition:
    transform 120ms ease,
    box-shadow 120ms ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

export const PrimaryButton = styled.button`
  ${actionLink}
  background: ${({ theme }) => theme.colors.accent};
  box-shadow: 4px 4px 0 ${({ theme }) => theme.colors.ink};
  font-family: inherit;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    cursor: progress;
    opacity: 0.7;
  }

  &:hover {
    transform: translate(2px, 2px);
    box-shadow: 2px 2px 0 ${({ theme }) => theme.colors.ink};
  }
`

export const ActionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space.lg};
`
