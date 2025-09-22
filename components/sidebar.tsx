"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import {
  FileIcon,
  FilePlus2,
  LayoutGrid,
  Plus,
  SettingsIcon,
  Trash as TrashIcon,
  Trash2,
  User2,
} from "lucide-react";
import { toast } from "sonner";
import { v4 as uuid } from "uuid";

import type { LucideIcon } from "lucide-react";
import type { File, Folder } from "@/types/db";

import { siteConfig } from "@/config/site";
import { useAppState } from "@/hooks";
import {
  createFile,
  createFolder,
  deleteFileFromDb,
  deleteFolderFromDb,
  updateFileInDb,
  updateFolderInDb,
} from "@/lib/db/queries";
import { cn } from "@/lib/utils";

import { Logo } from "./icons";
import { Settings } from "./settings";
import { Trash } from "./trash";
import { Workspaces } from "./workspaces";

// Type guard for items with valid IDs
function hasId<T extends { id?: string | null }>(
  item: T,
): item is T & { id: string } {
  return Boolean(item.id);
}

// UI Components
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  Dialog,
  DialogContent,
  DialogTrigger,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
  ScrollArea,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./ui";

// NavDialog Component
function NavDialog({
  title,
  description,
  icon: Icon,
  isCollapsed = false,
  children,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  isCollapsed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size={isCollapsed ? "icon" : "default"}
          className={cn("w-full justify-start", isCollapsed && "h-9 w-9")}
        >
          <Icon size={16} />
          {!isCollapsed && <span className="ml-2">{title}</span>}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <div className="flex items-center gap-2 border-b pb-4">
          <Icon size={20} />
          <div>
            <h2 className="font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}

// Folders Component (Expanded)
function Folders() {
  const pathname = usePathname();
  const params = useParams();

  // Get workspaceId from params safely
  const workspaceId = params.workspaceId as string | undefined;

  const {
    files: stateFiles,
    folders: stateFolders,
    addFile,
    deleteFile: _deleteFile,
    updateFile: _updateFile,
    addFolder: _addFolder,
    deleteFolder: _deleteFolder,
    updateFolder: _updateFolder,
  } = useAppState();

  const files = stateFiles.filter((file) => !file.inTrash);
  const _folders = stateFolders.filter((folder) => !folder.inTrash);

  const [_folderName, _setFolderName] = useState("Untitled");
  const [fileName, setFileName] = useState("Untitled");

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!_folderName.trim()) return;

    const folderId = uuid();
    const newFolder = {
      id: folderId,
      title: _folderName,
      iconId: "📁",
      data: null,
      createdAt: new Date().toISOString(),
      inTrash: false,
      bannerUrl: null,
      workspaceId: null,
    };

    try {
      _addFolder(newFolder);
      await createFolder(newFolder);
      toast.success("Folder created successfully");
    } catch (error) {
      console.error("Error creating folder:", error);
      toast.error("Failed to create folder");
    }

    _setFolderName("Untitled");
  };

  const handleCreateFile = async (folderId?: string) => {
    const fileId = uuid();
    const newFile = {
      id: fileId,
      title: fileName,
      iconId: "📄",
      data: null,
      createdAt: new Date().toISOString(),
      inTrash: false,
      bannerUrl: null,
      workspaceId: null,
      folderId: folderId || null,
    };

    try {
      addFile(newFile);
      await createFile(newFile);
      toast.success("File created successfully");
    } catch (error) {
      console.error("Error creating file:", error);
      toast.error("Failed to create file");
    }

    setFileName("Untitled");
  };

  const _handleUpdateFolder = async (folder: Folder, data: Partial<Folder>) => {
    try {
      _updateFolder(folder.id!, data);
      await updateFolderInDb({ ...folder, ...data });
      toast.success("Folder updated successfully");
    } catch (error) {
      console.error("Error updating folder:", error);
      toast.error("Failed to update folder");
    }
  };

  const _handleUpdateFile = async (file: File, data: Partial<File>) => {
    try {
      _updateFile(file.id!, data);
      await updateFileInDb({ ...file, ...data });
      toast.success("File updated successfully");
    } catch (error) {
      console.error("Error updating file:", error);
      toast.error("Failed to update file");
    }
  };

  const handleDeleteFolder = async (folderId: string) => {
    try {
      _deleteFolder(folderId);
      await deleteFolderFromDb(folderId);
      toast.success("Folder deleted successfully");
    } catch (error) {
      console.error("Error deleting folder:", error);
      toast.error("Failed to delete folder");
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    try {
      _deleteFile(fileId);
      await deleteFileFromDb(fileId);
      toast.success("File deleted successfully");
    } catch (error) {
      console.error("Error deleting file:", error);
      toast.error("Failed to delete file");
    }
  };

  return (
    <ScrollArea className="h-[calc(100vh-260px)] px-4">
      <div className="flex flex-col gap-1">
        {/* Create Folder Button */}
        <form
          onSubmit={handleCreateFolder}
          className="flex items-center gap-2 p-1"
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCreateFolder}
          >
            <Plus size={16} />
            <span className="ml-2">New Folder</span>
          </Button>
        </form>

        {/* Create File Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleCreateFile()}
          className="justify-start"
        >
          <FilePlus2 size={16} />
          <span className="ml-2">New File</span>
        </Button>

        <Separator className="my-2" />

        {/* Files without folders */}
        {files
          .filter((file) => !file.folderId)
          .filter(hasId)
          .map((file) => (
            <ContextMenu key={file.id}>
              <ContextMenuTrigger>
                <Link
                  href={
                    workspaceId
                      ? `/dashboard/${workspaceId}/${file.id}`
                      : `/dashboard/new-workspace`
                  }
                  className={cn(
                    "flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted",
                    workspaceId &&
                      pathname === `/dashboard/${workspaceId}/${file.id}` &&
                      "bg-muted",
                  )}
                >
                  <span>{file.iconId}</span>
                  <span className="truncate">{file.title}</span>
                </Link>
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem onClick={() => handleDeleteFile(file.id!)}>
                  <TrashIcon size={16} className="mr-2" />
                  Delete
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          ))}

        {/* Folders with files */}
        <Accordion type="multiple" className="w-full">
          {_folders
            .filter((folder: Folder) => folder.id)
            .map((folder: Folder, index: number) => (
              <AccordionItem
                key={folder.id}
                value={folder.id || `folder-${index}`}
              >
                <ContextMenu>
                  <ContextMenuTrigger>
                    <AccordionTrigger className="py-2 text-sm hover:bg-muted rounded px-2">
                      <div className="flex items-center gap-2">
                        <span>{folder.iconId}</span>
                        <span className="truncate">{folder.title}</span>
                      </div>
                    </AccordionTrigger>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    <ContextMenuItem
                      onClick={() => handleCreateFile(folder.id)}
                    >
                      <Plus size={16} className="mr-2" />
                      New File
                    </ContextMenuItem>
                    <ContextMenuItem
                      onClick={() => {
                        if (folder.id) handleDeleteFolder(folder.id);
                      }}
                    >
                      <TrashIcon size={16} className="mr-2" />
                      Delete Folder
                    </ContextMenuItem>
                  </ContextMenuContent>
                </ContextMenu>

                <AccordionContent className="pb-2">
                  <div className="flex flex-col gap-1 ml-4">
                    {files
                      .filter((file) => file.folderId === folder.id)
                      .filter(hasId)
                      .map((file) => (
                        <ContextMenu key={file.id}>
                          <ContextMenuTrigger>
                            <Link
                              href={
                                workspaceId
                                  ? `/dashboard/${workspaceId}/${file.id}`
                                  : `/dashboard/new-workspace`
                              }
                              className={cn(
                                "flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted",
                                workspaceId &&
                                  pathname ===
                                    `/dashboard/${workspaceId}/${file.id}` &&
                                  "bg-muted",
                              )}
                            >
                              <span>{file.iconId}</span>
                              <span className="truncate">{file.title}</span>
                            </Link>
                          </ContextMenuTrigger>
                          <ContextMenuContent>
                            <ContextMenuItem
                              onClick={() => handleDeleteFile(file.id)}
                            >
                              <TrashIcon size={16} className="mr-2" />
                              Delete
                            </ContextMenuItem>
                          </ContextMenuContent>
                        </ContextMenu>
                      ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
        </Accordion>
      </div>
    </ScrollArea>
  );
}

// Folders Collapsed Component
function FoldersCollapsed() {
  const pathname = usePathname();
  const params = useParams();

  // Get workspaceId from params safely
  const workspaceId = params.workspaceId as string | undefined;
  const {
    files: stateFiles,
    folders: stateFolders,
    addFile,
    deleteFile: _deleteFile,
    updateFile: _updateFile,
    addFolder: _addFolder,
    deleteFolder: _deleteFolder,
    updateFolder: _updateFolder,
  } = useAppState();

  const files = stateFiles.filter((file) => !file.inTrash);
  const _folders = stateFolders.filter((folder) => !folder.inTrash);

  const [_folderName, _setFolderName] = useState("Untitled");
  const [fileName, setFileName] = useState("Untitled");

  const handleCreateFile = async (folderId?: string) => {
    const fileId = uuid();
    const newFile = {
      id: fileId,
      title: fileName,
      iconId: "📄",
      data: null,
      createdAt: new Date().toISOString(),
      inTrash: false,
      bannerUrl: null,
      workspaceId: null,
      folderId: folderId || null,
    };

    try {
      addFile(newFile);
      await createFile(newFile);
      toast.success("File created successfully");
    } catch (error) {
      console.error("Error creating file:", error);
      toast.error("Failed to create file");
    }

    setFileName("Untitled");
  };

  return (
    <ScrollArea className="h-[calc(100vh-200px)] px-2">
      <div className="flex flex-col gap-1">
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger className="h-9 w-9 p-0">
                <Plus size={16} />
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="p-4 w-48">
                  <Button
                    onClick={() => handleCreateFile()}
                    className="w-full justify-start"
                    variant="ghost"
                  >
                    <FileIcon size={16} />
                    <span className="ml-2">New File</span>
                  </Button>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        {/* Files */}
        {files
          .filter(hasId)
          .slice(0, 3)
          .map((file) => (
            <Tooltip key={file.id} delayDuration={0}>
              <TooltipTrigger asChild>
                <Link
                  href={
                    workspaceId
                      ? `/dashboard/${workspaceId}/${file.id}`
                      : `/dashboard/new-workspace`
                  }
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded hover:bg-muted",
                    workspaceId &&
                      pathname === `/dashboard/${workspaceId}/${file.id}` &&
                      "bg-muted",
                  )}
                >
                  <span>{file.iconId}</span>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">{file.title}</TooltipContent>
            </Tooltip>
          ))}
      </div>
    </ScrollArea>
  );
}

// Main Sidebar Component
type SidebarProps = React.ComponentProps<"aside"> & {
  isCollapsed: boolean;
};

type NavItem = {
  title: string;
  description: string;
  icon: LucideIcon;
  content: React.FC;
};

const navItems: NavItem[] = [
  {
    title: "My Workspaces",
    description: "Manage your workspaces",
    icon: LayoutGrid,
    content: Workspaces,
  },
  {
    title: "Settings",
    description: "Manage your settings",
    icon: SettingsIcon,
    content: Settings,
  },
  {
    title: "Trash",
    description: "Manage your trash",
    icon: Trash2,
    content: Trash,
  },
];

export function Sidebar({ isCollapsed, className, ...props }: SidebarProps) {
  const { user } = useAppState();

  return (
    <aside
      className={cn("relative z-40 hidden lg:block", className)}
      {...props}
    >
      <div
        className={cn(
          "sticky inset-y-0 flex h-screen flex-col gap-2",
          !isCollapsed && "overflow-hidden",
        )}
      >
        <div
          className={cn(
            "flex",
            isCollapsed
              ? "my-px h-14 border-b"
              : "my-1 ml-4 mr-2 items-center gap-2",
          )}
        >
          <Logo size={44} className={cn("shrink-0", isCollapsed && "m-auto")} />
          {!isCollapsed && (
            <span className="font-handwriting text-2xl font-medium lowercase">
              {siteConfig.name}
            </span>
          )}
        </div>

        <nav className="flex flex-col items-center justify-center gap-1 px-4">
          {navItems.map(({ title, description, icon, content: Content }) =>
            isCollapsed ? (
              <Tooltip key={title} delayDuration={0}>
                <TooltipTrigger asChild>
                  <NavDialog
                    title={title}
                    icon={icon}
                    description={description}
                    isCollapsed
                  >
                    <Content />
                  </NavDialog>
                </TooltipTrigger>
                <TooltipContent side="right">{title}</TooltipContent>
              </Tooltip>
            ) : (
              <NavDialog
                key={title}
                title={title}
                icon={icon}
                description={description}
              >
                <Content />
              </NavDialog>
            ),
          )}
        </nav>

        <Separator className={isCollapsed ? "block" : "hidden"} />

        {isCollapsed ? <FoldersCollapsed /> : <Folders />}

        <div
          className={cn(
            "absolute z-10 transition-all animate-in fade-in-0 zoom-in-0 slide-in-from-bottom-full [animation-duration:500ms]",
            isCollapsed
              ? "inset-x-0 bottom-1"
              : "inset-x-2 bottom-2 flex items-center gap-2 rounded-full border bg-background/10 p-2 shadow backdrop-blur-md hover:shadow-xl",
          )}
        >
          {isCollapsed ? (
            <div className="mx-auto flex rounded-full border p-0.5 shadow">
              <Avatar>
                <AvatarImage
                  src={user?.image ?? undefined}
                  className="rounded-full"
                />
                <AvatarFallback className="cursor-pointer bg-background hover:bg-muted">
                  <User2 className="size-5" />
                </AvatarFallback>
              </Avatar>
            </div>
          ) : (
            <>
              <Avatar className="m-auto">
                <AvatarImage src={user?.image ?? undefined} />
                <AvatarFallback>
                  <User2 className="size-6 text-muted-foreground" />
                </AvatarFallback>
              </Avatar>

              <div className="w-full font-medium">
                <p className="line-clamp-1 text-sm">{user?.name ?? "User"}</p>
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  Dashboard User
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}

// Mobile Sidebar
export function SidebarMobile() {
  return (
    <div className="block lg:hidden">
      {/* Mobile sidebar implementation would go here */}
      <div className="p-4">
        <p>Mobile Sidebar</p>
      </div>
    </div>
  );
}
