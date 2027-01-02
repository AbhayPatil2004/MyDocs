import DocumentLibrary from "@/components/documents/DocumentLibrary";

export default function ArchivedPage() {
  return (
    <DocumentLibrary
      title="Archive"
      description="Keep completed or inactive documents without removing them from your vault."
      archived
      showUpload={false}
    />
  );
}
