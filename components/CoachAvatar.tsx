type Props = { id: number; name: string; hue: number; hasPhoto: boolean | number; v: number };
/** Coach photo (if uploaded) with the gradient-initial tile as fallback. Server component. */
export default function CoachAvatar({ id, name, hue, hasPhoto, v }: Props) {
  return (
    <div className="pic" style={{ background: `linear-gradient(135deg,hsl(${hue} 80% 50%),hsl(${(hue + 60) % 360} 70% 22%))` }}>
      {hasPhoto ? <img src={`/api/v1/coaches/${id}/photo?v=${v}`} alt={`Portrait of ${name}`} loading="lazy" width={480} height={480} /> : <b aria-hidden>{name[0]}</b>}
    </div>
  );
}
