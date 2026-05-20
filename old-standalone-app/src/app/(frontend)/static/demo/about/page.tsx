import { ContentBlock } from '@/components/ContentBlock';
import { contentBlockData } from '@/components/ContentBlock/ContentBlock.data';
import { PremiumHero } from '@/components/PremiumHero';
import { Quote } from '@/components/Quote';
import { quoteData } from '@/components/Quote/Quote.data';

export default function MultisoftAboutPage() {
  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Engineering the Digital Vanguard"
        subtitle="Empowering enterprises with specialized software solutions and robust technology infrastructure since 2008."
        media={{
          url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80',
        }}
      />

      <div className="mx-auto max-w-7xl px-6 py-24">
        <ContentBlock title="Our Heritage" columns={contentBlockData.multisoft_about.columns}>
          <div
            // biome-ignore lint/security/noDangerouslySetInnerHtml: content is trusted demo data
            dangerouslySetInnerHTML={{ __html: contentBlockData.multisoft_about.content }}
          />
        </ContentBlock>
      </div>

      <div className="mx-auto max-w-4xl px-6 py-24">
        <Quote author={quoteData.multisoft_ceo.author} quote={quoteData.multisoft_ceo.quote} />
      </div>

      <div className="mx-auto max-w-7xl px-6 py-24">
        <ContentBlock
          title="Global Vanguard"
          columns={contentBlockData.three_column_features.columns}
        >
          <div
            // biome-ignore lint/security/noDangerouslySetInnerHtml: content is trusted demo data
            dangerouslySetInnerHTML={{ __html: contentBlockData.three_column_features.content }}
          />
        </ContentBlock>
      </div>
    </main>
  );
}
