# Recipe: find After Effects controls by voice with OpenDive

## Say or type

```
where do I change this layer's opacity?
how do I open the timeline panel?
select layer 2 and open its transform properties
```

## Mode

Guide to learn. Dry-run then Background to have it click.

## What happens

1. Open your composition. Hold ⌃Space and ask about one control.
2. In Guide mode, OpenDive answers aloud, flies its pointer to the control and can circle it or draw an arrow.
3. If the control needs a layer selected first, the pointer goes to the layer.
4. You click it yourself, then ask the next step.
5. To act, run Dry-run first, save your project, then switch to Background.

## Tips and limits

- Name the layer and the property.
- Make the panel large. Tiny icons blur in a downscaled frame.
- Short requests beat long chains.
- It cannot read your composition data, only the screen.
- Preview footage in the frame goes to the model. Use Private mode or a local model for NDA work.
- Esc twice stops everything.

Full guide: https://opendive.sh/use-cases/after-effects/

## Related recipes

- [Premiere Pro by voice](premiere-pro.md)
- [DaVinci Resolve by voice](davinci-resolve.md)
