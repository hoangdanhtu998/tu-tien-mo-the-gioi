# Frame rate on real phones

No phone has been measured yet. Only the owner fills in the table, from a real phone.

## Method
1. PC and phone on the same Wi-Fi. On the PC, in this folder: `npm run phone`. Open the `Network:` address it prints on the phone.
   Android: Chrome. iPhone: Safari.
2. Battery above 50%, battery saver off, no charger, other apps closed, screen brightness as usual, phone held sideways.
3. Menu `Đi tới` > `Đồ họa`: choose the tier. Open the menu again > `Hiện fps`.
4. Choose `Động phủ` and let the character walk there. After the first minute, note the usual fps and the lowest fps for one more minute.
5. At `Động phủ`, turn the camera slowly all the way round and note the lowest fps (the heaviest view found on the PC).
6. Repeat for the other tiers. Then walk on for ten minutes on the tier you like and read again: a warm phone slows down.
7. Stop the server on the PC with Ctrl+C.

The counter shows frames in the last second and the slowest single frame. It cannot exceed the screen's refresh rate.

## Results
| Date | Phone | Browser and version | Tier | Usual fps while walking | Lowest fps while walking | Lowest fps turning at the cave | After 10 minutes |
|---|---|---|---|---|---|---|---|
