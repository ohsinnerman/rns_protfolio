/** Up and down buttons. They work the same with a thumb, a mouse or a keyboard. */
export function MoveButtons({ at, count, name, onMove }: { at: number; count: number; name: string; onMove: (to: number) => void }) {
  return (
    <span class="moves">
      <button type="button" class="icon-button" disabled={at === 0} aria-label={`Move ${name} up`} onClick={() => onMove(at - 1)}><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 12l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" /></svg></button>
      <button type="button" class="icon-button" disabled={at === count - 1} aria-label={`Move ${name} down`} onClick={() => onMove(at + 1)}><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 6l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" /></svg></button>
    </span>
  );
}
