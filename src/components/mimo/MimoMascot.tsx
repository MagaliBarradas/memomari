import { cn } from "@/lib/utils";
import { appPath } from "@/lib/base-path";
import { getMimoAsset, type MimoExpression } from "./mimo-registry";
import "./MimoMascot.css";

export type MimoMascotSize = "small" | "medium" | "large";

export type MimoMascotProps = {
  expression: MimoExpression;
  size?: MimoMascotSize;
  alt?: string;
  animated?: boolean;
  state?: string;
  context?: string;
  className?: string;
};

export function MimoMascot({
  expression,
  size = "medium",
  alt,
  animated = false,
  state,
  context,
  className,
}: MimoMascotProps) {
  const asset = getMimoAsset(expression);
  const accessibleName = alt ?? `Mimo ${asset.label}`;

  return (
    <figure
      className={cn(
        "mimo-mascot",
        `mimo-mascot--${size}`,
        animated && "mimo-mascot--animated",
        className,
      )}
      data-expression={expression}
      data-state={state}
      data-context={context}
    >
      {asset.src ? (
        <img className="mimo-mascot__image" src={appPath(asset.src)} alt={accessibleName} />
      ) : (
        <div
          className="mimo-mascot__pending"
          role="img"
          aria-label={`${accessibleName}. Ilustração oficial pendente.`}
          data-mimo-missing
        >
          Mimo
        </div>
      )}
    </figure>
  );
}
