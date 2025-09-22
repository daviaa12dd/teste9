import { AdvancedNotionEditor } from "@/components/editor/advanced-notion-editor";

interface FilePageProps {
  params: Promise<{
    workspaceId: string;
    fileId: string;
  }>;
}

export default async function FilePage({ params }: FilePageProps) {
  const { workspaceId, fileId } = await params;

  return (
    <div className="h-full w-full">
      <AdvancedNotionEditor
        fileId={fileId}
        onContentChange={(content) => {
          // TODO: Implementar auto-save no banco de dados
          console.log(
            "Content changed for file:",
            fileId,
            content.substring(0, 100) + "...",
          );
        }}
      />
    </div>
  );
}
