import type { MindLayoutOption } from '../../services/mindCatalog'

type MindLayoutIconProps = {
  option: MindLayoutOption
}

const leafRadius = 3

const rootRadius = 4.5

export const MindLayoutIcon = (props: MindLayoutIconProps) => {
  const { option } = props

  const [rootX, rootY] = option.root

  const renderBranch = ([x, y]: [number, number]) => (
    <g key={`${x}-${y}`}>
      <path d={`M${rootX} ${rootY}L${x} ${y}`} />
      <circle cx={x} cy={y} r={leafRadius} fill="currentColor" />
    </g>
  )

  return (
    <svg
      aria-hidden="true"
      width="34"
      height="24"
      viewBox="0 0 34 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      {option.leaves.map(renderBranch)}
      <circle cx={rootX} cy={rootY} r={rootRadius} fill="currentColor" />
    </svg>
  )
}
