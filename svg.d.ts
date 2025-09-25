// svg.d.ts - Declaraciones de tipos para archivos SVG
declare module "*.svg" {
  import type { FC, SVGProps } from "react"
  const content: FC<SVGProps<SVGSVGElement>>
  export default content
}
