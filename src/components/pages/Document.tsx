import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import Loading from "../atoms/Loading";

const fetchDocument = async (name: string, language: string) => {
  const res = await fetch(`/data/pages/${name}_${language}.md`);
  if (!res.ok) throw new Error(`Failed to load ${name} (${res.status})`);
  return res.text();
};

/** A page written in Markdown, one file per language. */
function DocumentPage({ name }: { name: string }) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "en";
  const { isPending, data } = useQuery({
    queryKey: ["document", name, language],
    queryFn: () => fetchDocument(name, language),
    throwOnError: true,
  });

  if (isPending) return <Loading />;

  return (
    <article className="mx-auto max-w-3xl space-y-3 px-4 py-6 text-foreground [&_details[open]]:space-y-3 [&_details]:rounded-[var(--radius-control)] [&_details]:px-3 [&_details]:py-2 [&_details]:shadow-[inset_0_0_0_1px_var(--border)] [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mt-8 [&_h2]:border-b [&_h2]:pb-1 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:font-semibold [&_img]:mx-auto [&_img]:block [&_img]:rounded-[var(--radius-control)] [&_img]:shadow-[var(--panel-shadow)] [&_li]:ml-5 [&_li]:list-disc [&_li]:text-sm [&_li]:leading-6 [&_ol>li]:list-decimal [&_p]:text-sm [&_p]:text-muted-foreground [&_summary]:cursor-pointer [&_summary]:text-sm [&_summary]:font-semibold">
      {/* Raw HTML lets a page fold its less needed parts into <details>. */}
      <ReactMarkdown rehypePlugins={[rehypeRaw]}>{data}</ReactMarkdown>
    </article>
  );
}

export default DocumentPage;
