
"use client";

import { TableRow, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, ExternalLink } from "lucide-react";
import type { House } from "./house-table";
import { useToast } from "@/hooks/use-toast";
import { deleteHouseAction, toggleHouseStatusAction } from "@/actions/houseActions";

interface HouseTableRowProps {
  house: House;
  onEdit: (house: House) => void;
}

export function HouseTableRow({ house, onEdit }: HouseTableRowProps) {
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${house.name}"?`)) return;

    const result = await deleteHouseAction(house.id);
    if (result.success) {
      toast({
        title: "House Deleted",
        description: `"${house.name}" has been permanently removed.`,
      });
    } else {
       toast({
        title: "Error",
        description: result.message,
        variant: "destructive",
      });
    }
  };

  const toggleStatus = async () => {
    const result = await toggleHouseStatusAction(house.id, house.status);
    if (result.success) {
       toast({
        title: "Status Updated",
        description: `"${house.name}" is now ${house.status === 'Published' ? 'a Draft' : 'Published'}.`,
      });
    } else {
       toast({
        title: "Error",
        description: result.message,
        variant: "destructive",
      });
    }
  }
  
  return (
    <TableRow>
        <TableCell className="font-medium hidden sm:table-cell truncate max-w-[150px]">{house.id}</TableCell>
        <TableCell className="font-medium">{house.name}</TableCell>
        <TableCell className="hidden md:table-cell">{house.category}</TableCell>
        <TableCell className="hidden md:table-cell">{house.locationName}</TableCell>
        <TableCell className="hidden lg:table-cell">{house.bedrooms}</TableCell>
        <TableCell className="hidden lg:table-cell">{house.bathrooms}</TableCell>
        <TableCell className="hidden lg:table-cell">{house.guests}</TableCell>
        <TableCell>
            <Badge variant={house.status === "Published" ? "default" : "outline"}
            className={house.status === 'Published' ? 'bg-green-500/20 text-green-700 hover:bg-green-500/30 cursor-pointer' : 'cursor-pointer'}
            onClick={toggleStatus}
            >
                {house.status}
            </Badge>
        </TableCell>
        <TableCell>
            <Button variant="ghost" size="icon" asChild>
                <a href={house.locationUrl || '#'} target="_blank" rel="noopener noreferrer" aria-label="View on map"
                className={!house.locationUrl ? "opacity-50 cursor-not-allowed" : ""}>
                    <ExternalLink className="h-4 w-4" />
                </a>
            </Button>
        </TableCell>
        <TableCell>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                <Button aria-haspopup="true" size="icon" variant="ghost">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Toggle menu</span>
                </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                 <DropdownMenuItem onSelect={toggleStatus}>
                    {house.status === "Published" ? "Unpublish" : "Publish"}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onEdit(house)}>
                    Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} className="text-red-600 focus:text-red-600">Delete</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </TableCell>
    </TableRow>
  )
}
