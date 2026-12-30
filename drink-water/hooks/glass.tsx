import type { ClientModule, JsonValue } from 'claude-code'

// The button: a rounded pill with the 💧 and the word Water. Its whole area is clickable and sizes to what it draws.
// The state is whether the pointer is over it: the border lights up under the pointer, so it feels like a button.
const Water: ClientModule<JsonValue, boolean> = (_props, surface) => {
  const { Box, Text } = surface.elements
  const isHovered = surface.state === true

  surface.onPointer(event => {
    if (event.type === 'enter') {
      surface.setState(true)
    } else if (event.type === 'leave') {
      surface.setState(false)
    } else if (event.type === 'up' && event.button === 'left') {
      surface.post({ kind: 'drink' })
    }
  })

  return (
    <Box borderStyle="round" borderColor={isHovered ? 'suggestion' : 'promptBorder'} paddingX={1}>
      <Text>💧 Water</Text>
    </Box>
  )
}

export default Water
