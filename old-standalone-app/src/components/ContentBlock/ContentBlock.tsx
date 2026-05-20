import RichTextRenderer from '@/components/payload/RichText';

export interface ContentBlockProps {
  title?: string;
  columns?: number;
  content?: any;
  children?: React.ReactNode;
}

export const ContentBlock: React.FC<ContentBlockProps> = ({ title, content, children }) => {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      {title && (
        <h2 className="mb-12 text-4xl font-black uppercase tracking-tighter md:text-5xl">
          {title}
        </h2>
      )}
      <div className="max-w-none">
        {content ? <RichTextRenderer data={content} enableGutter={false} /> : children}
      </div>
    </section>
  );
};
