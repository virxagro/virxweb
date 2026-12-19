import { pageMetadata } from '@/lib/metadata';
import BlogSection from '@/components/BlogSection';
import { getSeo } from "@/lib/editorial";

export const revalidate = 60;

export async function generateMetadata() {
  const seo = await getSeo("blog");
  return pageMetadata({
  path: "/blog",
  title: seo?.title || "Blog VIRX | Cómo medir y registrar la lluvia en el campo",
  description: seo?.description || "Guías para elegir un pluviómetro, interpretar los milímetros de lluvia y llevar un historial de precipitaciones en tu campo.",
  keywords: ["medición de lluvia", "pluviómetros", "precipitaciones", "campo argentino"],
  });
}

export default function BlogIndex() {
  return (
    <div className="bg-[#080f19] min-h-screen pt-12 md:pt-16 pb-24 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-white mb-6">
            Cómo medir la lluvia <span className="text-transparent bg-clip-text bg-gradient-to-r from-virx-cyan to-blue-500">en el campo</span>
          </h1>
          <p className="text-xl text-white/60 font-medium leading-relaxed">
            Todo lo que necesitás saber sobre pluviómetros, milímetros de lluvia y tecnología aplicada al registro de precipitaciones.
          </p>
        </div>

        {/* Grid de Artículos Refactorizado */}
        <BlogSection />

      </div>
    </div>
  );
}
