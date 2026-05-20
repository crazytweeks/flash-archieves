import { ContentBlock } from '@/components/ContentBlock';
import { contentBlockData } from '@/components/ContentBlock/ContentBlock.data';
import { FormBlock } from '@/components/FormBlock';
import { formBlockData } from '@/components/FormBlock/FormBlock.data';

export default function MultisoftContactPage() {
  return (
    <main className="flex flex-col">
      <div className="bg-surface/30 pt-24 pb-12">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h1 className="text-6xl font-black tracking-tighter md:text-8xl">Global Presence</h1>
          <p className="mt-6 text-xl text-foreground/40 font-medium">
            Connect with our specialists across four continents.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div className="flex flex-col justify-center">
            <ContentBlock
              title="Reach the Nexus"
              columns={contentBlockData.multisoft_about.columns}
            >
              <p className="text-lg opacity-70">
                Our secure communication channels are monitored 24/7 by deployment specialists.
              </p>
            </ContentBlock>
          </div>
          <FormBlock
            title={formBlockData.contact_multisoft.title}
            description={formBlockData.contact_multisoft.description}
            fields={formBlockData.contact_multisoft.fields as any}
            submitLabel={formBlockData.contact_multisoft.submitLabel}
          />
        </div>
      </div>
    </main>
  );
}
