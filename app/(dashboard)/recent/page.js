import DocumentLibrary from "@/components/documents/DocumentLibrary";

export default function RecentPage() {
  return (
    <DocumentLibrary
      title="Recent documents"
      description="Your newest additions, in one easy-to-scan place."
      showUpload
    />
  );
}
