"use client";

import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MoreHorizontal } from "lucide-react";
import type { Category } from "./category-table";
import { useToast } from "@/hooks/use-toast";
import { deleteCategoryAction } from "@/actions/categoryActions";
import Image from "next/image";

interface CategoryTableRowProps {
  category: Category;
  onEdit: (category: Category) => void;
}

export function CategoryTableRow({ category, onEdit }: CategoryTableRowProps) {
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete the category "${category.name}"?`)) return;

    const result = await deleteCategoryAction(category.id);
    if (result.success) {
      toast({
        title: "Category Deleted",
        description: `"${category.name}" has been permanently removed.`,
      });
    } else {
       toast({
        title: "Error",
        description: result.message,
        variant: "destructive",
      });
    }
  };
  
  return (
    <TableRow>
        <TableCell className="hidden sm:table-cell">
            <Image 
                src={category.images?.[0] || "https://placehold.co/100x100.png"} 
                alt={category.name}
                width={40}
                height={40}
                className="rounded-md object-cover"
                data-ai-hint="abstract"
            />
        </TableCell>
        <TableCell className="font-medium">
            <Dialog>
                <DialogTrigger asChild>
                    <span className="cursor-pointer hover:underline">{category.name}</span>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[625px]">
                    <DialogHeader>
                        <DialogTitle>{category.name} Images</DialogTitle>
                        <DialogDescription>
                           A gallery of all images associated with this category.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 py-4 max-h-[70vh] overflow-y-auto">
                        {category.images && category.images.length > 0 ? (
                            category.images.map((img, index) => (
                                <div key={index} className="relative group">
                                    <Image
                                        src={img}
                                        alt={`${category.name} image ${index + 1}`}
                                        width={200}
                                        height={200}
                                        className="rounded-md object-cover w-full aspect-square"
                                    />
                                </div>
                            ))
                        ) : (
                            <p className="col-span-full text-center text-muted-foreground py-10">No images for this category.</p>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </TableCell>
        <TableCell className="hidden md:table-cell truncate max-w-xs">{category.description}</TableCell>
        <TableCell className="text-right">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                <Button aria-haspopup="true" size="icon" variant="ghost">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Toggle menu</span>
                </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => onEdit(category)}>
                    Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} className="text-red-600 focus:text-red-600">Delete</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </TableCell>
    </TableRow>
  )
}
