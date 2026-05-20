# TimerOverlayBlock

A countdown timer overlay component that can be positioned anywhere on the screen. Perfect for limited-time offers, events, promotions, or any time-sensitive content.

## Features

- **7 Position Options**: Top-left, top-right, top-center, bottom-left, bottom-right, bottom-center, center
- **3 Size Options**: Small, medium, large
- **Customizable Styling**: Background color, text color, accent color, border color, border radius, shadow
- **Smart Behavior**: Dismissible, auto-hide on expiration, custom expired message, auto-hide after time
- **Action Button**: Optional CTA button with customizable styling
- **Smooth Animations**: Enter/exit animations based on position
- **Real-time Countdown**: Updates every second with days, hours, minutes, seconds

## Configuration

### Basic Fields

- **Title** (optional): Displayed above the countdown
- **Message** (optional): Description text shown with the timer
- **End Date & Time** (required): When the countdown should end
- **Position**: Where to display the overlay (7 options)
- **Size**: Display size (small/medium/large)

### Styling Options

- **Background Color**: CSS color value for overlay background
- **Text Color**: CSS color value for text elements
- **Accent Color**: CSS color value for countdown numbers
- **Border Color**: CSS color value for border
- **Border Radius**: Corner rounding (none/sm/rounded/lg/full)
- **Shadow**: Add drop shadow effect

### Behavior Options

- **Dismissible**: Allow users to close the overlay
- **Hide When Expired**: Automatically hide when countdown reaches zero
- **Show Expired Message**: Display custom message when timer expires
- **Auto Hide**: Automatically hide after specified time
- **Hide After**: Number of seconds before auto-hiding

### Action Button

- **Show**: Enable/disable action button
- **Text**: Button label
- **URL**: Link destination
- **Style**: Button appearance (solid/outline/light/flat/faded/shadow)

## Usage in Pages

1. Go to your page in the Payload admin
2. Add a new block and select "Timer Overlay"
3. Configure the timer settings
4. Set the end date/time for your countdown
5. Customize appearance and behavior
6. Save and publish

## Technical Implementation

### Component Structure

```
TimerOverlayBlock/
├── config.ts          # Payload block configuration
├── Component.tsx       # React component implementation
└── README.md          # This documentation
```

### Integration Points

- **Pages Collection**: Added to blocks array in Pages collection
- **RenderBlocks**: Mapped as "timer-overlay" → TimerOverlayComponent
- **Type Generation**: Full TypeScript support with generated Payload types

### Position Classes

The component uses fixed positioning with these CSS classes:

- `top-left`: Fixed top-4 left-4
- `top-right`: Fixed top-4 right-4  
- `top-center`: Fixed top-4 left-1/2 with transform
- `bottom-left`: Fixed bottom-4 left-4
- `bottom-right`: Fixed bottom-4 right-4
- `bottom-center`: Fixed bottom-4 left-1/2 with transform
- `center`: Fixed top-1/2 left-1/2 with transform

### Animations

Each position has custom enter/exit animations:

- **Corner positions**: Slide in from respective corners
- **Center positions**: Slide in from top/bottom
- **Center**: Scale animation

## Example Usage

### In Component (Direct)

```tsx
<TimerOverlayComponent
  title="Limited Time Offer!"
  message="Don't miss out on this special deal"
  endDateTime="2024-12-31T23:59:59.000Z"
  position="top-right"
  size="medium"
  style={{
    backgroundColor: "#ffffff",
    textColor: "#1f2937",
    accentColor: "#3b82f6",
    borderColor: "#e5e7eb",
    borderRadius: "rounded",
    shadow: true
  }}
  behavior={{
    dismissible: true,
    hideWhenExpired: false,
    showExpiredMessage: true,
    autoHide: false
  }}
  actionButton={{
    show: true,
    text: "Shop Now",
    url: "/shop",
    style: "solid"
  }}
  enabled={true}
/>
```

### In Payload (Block)

The block is automatically available in the Payload admin when editing pages. Simply:

1. Add a new block
2. Select "Timer Overlay" 
3. Fill in the configuration
4. Save and publish

## Dependencies

- **@heroui/react**: UI components (Card, Button)
- **framer-motion**: Animations
- **lucide-react**: Icons (Clock, X)
- **Payload CMS**: Block system and types

## Browser Compatibility

- Modern browsers with CSS Grid and Flexbox support
- ES2017+ JavaScript features
- CSS custom properties support

## Performance Notes

- Timer updates every 1000ms (1 second)
- Animations are GPU accelerated
- Component unmounts cleanly to prevent memory leaks
- Automatic cleanup of intervals on unmount

## Styling Customization

The component uses Tailwind CSS classes combined with inline styles for colors. You can override styles by:

1. Using the built-in style configuration options
2. Adding custom CSS classes via className prop
3. Overriding component styles in your CSS

## Accessibility

- Semantic HTML structure
- Proper ARIA labels for screen readers
- Keyboard navigation support for dismiss button
- High contrast color options available

## Testing

A test page is available at `/timer-test` which demonstrates:

- 5-minute countdown timer
- Top-right positioning
- Dismissible behavior
- Action button functionality
- Custom styling

## Future Enhancements

Potential improvements for future versions:

- Sound notifications when timer expires
- Multiple timer support on same page
- Custom animations per position
- Theme-based color presets
- Mobile-responsive positioning
- Timer pause/resume functionality
- Recurring timer support
