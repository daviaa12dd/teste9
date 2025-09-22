import { SimpleDatabaseView } from "@/components/database/simple-database-view";

export default function DatabasePage() {
  return (
    <div className="h-screen w-full">
      <SimpleDatabaseView databaseId="sample-database" />
    </div>
  );
}