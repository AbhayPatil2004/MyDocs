import DocumentLibrary from "@/components/documents/DocumentLibrary";

export default async function DocumentsPage({ searchParams }) {
  const { category } = await searchParams;
  return <DocumentLibrary initialCategory={category || "All"} />;
}
