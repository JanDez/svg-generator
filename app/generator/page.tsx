// app/generator/page.tsx
import FlowerGenerator from "@/components/FlowerGenerator"
import RandomPetal from "@/components/RandomPetal"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function GeneratorPage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="p-4 border-b">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-semibold">SVG Generator</h1>
          <div className="space-x-4">
            <Link href="/" passHref>
              <Button variant="ghost">Home</Button>
            </Link>
            <Link href="/camellia" passHref>
              <Button variant="ghost">Camellia Pattern</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">SVG Flower Generator</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Create unique flower patterns with procedurally generated petals
          </p>
        </div>
      </section>

      {/* Generator Section */}
      <section className="py-8">
        <FlowerGenerator />
      </section>

      {/* Random Petals Section */}
      <section className="py-12 px-4 bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Random Petal Gallery</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 justify-items-center">
            {Array.from({ length: 24 }).map((_, index) => (
              <div key={index} className="p-2">
                <RandomPetal />
              </div>
            ))}
          </div>

          <p className="text-center text-muted-foreground mt-8">
            Each petal is generated with completely random parameters
          </p>
        </div>
      </section>

      {/* Technical Information */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Technical Details</h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 border border-border rounded-lg">
              <h3 className="text-lg font-semibold mb-3">SVG Components</h3>
              <ul className="text-muted-foreground space-y-2">
                <li>• Dynamic props for customization</li>
                <li>• Procedural shape generation</li>
                <li>• SVG geometry manipulation</li>
                <li>• Performance optimization</li>
              </ul>
            </div>

            <div className="p-6 border border-border rounded-lg">
              <h3 className="text-lg font-semibold mb-3">Color System</h3>
              <ul className="text-muted-foreground space-y-2">
                <li>• HSL color space utilization</li>
                <li>• Random color variations</li>
                <li>• Harmonious color schemes</li>
                <li>• Dynamic opacity control</li>
              </ul>
            </div>

            <div className="p-6 border border-border rounded-lg">
              <h3 className="text-lg font-semibold mb-3">Randomization</h3>
              <ul className="text-muted-foreground space-y-2">
                <li>• Size and rotation variance</li>
                <li>• Shape parameter randomization</li>
                <li>• Color range constraints</li>
                <li>• Controlled chaos approach</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

