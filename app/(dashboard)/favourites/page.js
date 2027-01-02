import DocumentLibrary from "@/components/documents/DocumentLibrary";

export default function FavouritesPage() {
  return (
    <DocumentLibrary
      title="Favourites"
      description="The documents you’ve marked to keep close."
      favourite
      showUpload={false}
    />
  );
}
