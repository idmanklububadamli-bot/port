import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const mockShips = [
  { id: "1", imo: "9315367", name: "Seaspan Lumina", type: "Container", capacity: 10000, status: "At Sea" },
  { id: "2", imo: "9400234", name: "Nordic Freedom", type: "Tanker", capacity: 50000, status: "In Port" },
  { id: "3", imo: "9820011", name: "Bulk Voyager", type: "Bulk Carrier", capacity: 75000, status: "Anchored" },
];

export default function ShipsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Fleet Management</h1>
          <p className="text-slate-500 mt-1">Manage ships, vessels, and capacity details.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" /> Add Ship
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-medium">Registered Ships</CardTitle>
            <div className="flex items-center w-72">
              <Search className="w-4 h-4 text-slate-400 absolute ml-3" />
              <Input placeholder="Search by IMO or name..." className="pl-9 h-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>IMO Number</TableHead>
                <TableHead>Vessel Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Capacity (DWT)</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockShips.map((ship) => (
                <TableRow key={ship.id}>
                  <TableCell className="font-medium">{ship.imo}</TableCell>
                  <TableCell>{ship.name}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                      {ship.type}
                    </span>
                  </TableCell>
                  <TableCell>{ship.capacity.toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-md p-0 text-slate-500 outline-none hover:bg-slate-100 hover:text-slate-900">
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View details</DropdownMenuItem>
                        <DropdownMenuItem>Edit vessel</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
