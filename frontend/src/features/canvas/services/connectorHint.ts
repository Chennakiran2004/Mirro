type ConnectorState = {
  hasSource: boolean
  isDragging: boolean
  hasTarget: boolean
}

export const connectDragThresholdPx = 5

export const connectorHintFor = (state: ConnectorState) => {
  if (state.isDragging) {
    return state.hasTarget ? 'Let go to connect' : 'Drag to another element and let go to connect'
  }

  return state.hasSource
    ? 'Click another element, or drag to it'
    : 'Click an element, or drag from one to another'
}
