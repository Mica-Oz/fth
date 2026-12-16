import { splitMoney } from "@/app/lib/sample";

/** Large display money figure: superscript $, muted cents. */
export default function Money({ value, className = "", style }: { value: number; className?: string; style?: React.CSSProperties }) {
  const { dollars, cents } = splitMoney(value);
  return (
    <div className={`figure ${className}`} style={style} aria-label={`$${dollars}.${cents}`}>
      <sup>$</sup>
      {dollars}
      <span className="cents">.{cents}</span>
    </div>
  );
}
