"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Badge } from "@/src/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
  ArrowUpDown,
  Eye,
  Edit,
  Trash2,
  Download,
  Plus,
  SortAsc,
  SortDesc
} from "lucide-react";

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: any) => React.ReactNode;
  className?: string;
}

interface ResponsiveTableProps {
  data: any[];
  columns: TableColumn[];
  rowsPerPage?: number;
  title?: string;
  description?: string;
  searchPlaceholder?: string;
  onRowClick?: (row: any) => void;
  onEdit?: (row: any) => void;
  onDelete?: (row: any) => void;
  onView?: (row: any) => void;
  showActions?: boolean;
  loading?: boolean;
  emptyMessage?: string;
  customActions?: Array<{
    label: string;
    icon?: React.ReactNode;
    onClick: (row: any) => void;
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  }>;
}

export default function ResponsiveTable({
  data,
  columns,
  rowsPerPage = 10,
  title,
  description,
  searchPlaceholder = "Rechercher...",
  onRowClick,
  onEdit,
  onDelete,
  onView,
  showActions = true,
  loading = false,
  emptyMessage = "Aucune donnée disponible",
  customActions = []
}: ResponsiveTableProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Filtrage
  const filteredData = useMemo(() => {
    if (!search) return data;
    
    return data.filter((row) =>
      Object.values(row).some((value) =>
        String(value).toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, data]);

  // Tri
  const sortedData = useMemo(() => {
    if (!sortBy) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      
      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / rowsPerPage);
  const paginatedData = sortedData.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const handleSort = (columnKey: string) => {
    if (sortBy === columnKey) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(columnKey);
      setSortOrder("asc");
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const getPageNumbers = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];
    let l;

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= page - delta && i <= page + delta)) {
        range.push(i);
      }
    }

    for (const i of range) {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      l = i;
    }

    return rangeWithDots;
  };

  const renderCellContent = (column: TableColumn, row: any) => {
    const value = row[column.key];
    
    if (column.render) {
      return column.render(value, row);
    }

    if (typeof value === 'boolean') {
      return (
        <Badge variant={value ? "default" : "secondary"}>
          {value ? "Oui" : "Non"}
        </Badge>
      );
    }

    if (value instanceof Date) {
      return value.toLocaleDateString('fr-FR');
    }

    return String(value || '-');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      {(title || description) && (
        <div className="flex items-center justify-between">
          <div>
            {title && <h2 className="text-2xl font-bold text-gray-900">{title}</h2>}
            {description && <p className="text-gray-600 mt-1">{description}</p>}
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={handleSearchChange}
            className="pl-10 bg-gray-50 border-gray-200 focus:border-blue-400 focus:ring-blue-400/20"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="border-gray-200 hover:border-gray-300">
                <Filter className="w-4 h-4 mr-2" />
                Filtres
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Tous</DropdownMenuItem>
              <DropdownMenuItem>Actifs</DropdownMenuItem>
              <DropdownMenuItem>Inactifs</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button variant="outline" className="border-gray-200 hover:border-gray-300">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/80 hover:bg-gray-50">
                <TableHead className="w-12 font-semibold text-gray-700">
                  #
                </TableHead>
                {columns.map((column) => (
                  <TableHead 
                    key={column.key} 
                    className={`font-semibold text-gray-700 ${column.className || ''}`}
                  >
                    <div className="flex items-center gap-2">
                      {column.label}
                      {column.sortable && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-1 hover:bg-gray-200"
                          onClick={() => handleSort(column.key)}
                        >
                          {sortBy === column.key ? (
                            sortOrder === "asc" ? (
                              <SortAsc className="h-3 w-3 text-blue-600" />
                            ) : (
                              <SortDesc className="h-3 w-3 text-blue-600" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3 text-gray-400" />
                          )}
                        </Button>
                      )}
                    </div>
                  </TableHead>
                ))}
                {showActions && (
                  <TableHead className="w-20 text-center font-semibold text-gray-700">Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: rowsPerPage }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div className="w-6 h-6 bg-gray-200 rounded animate-pulse"></div>
                    </TableCell>
                    {columns.map((column) => (
                      <TableCell key={column.key}>
                        <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                      </TableCell>
                    ))}
                    {showActions && (
                      <TableCell>
                        <div className="h-8 w-8 bg-gray-200 rounded animate-pulse mx-auto"></div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : paginatedData.length > 0 ? (
                paginatedData.map((row, index) => (
                  <TableRow 
                    key={index}
                    className={`hover:bg-blue-50/50 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
                    onClick={() => onRowClick?.(row)}
                  >
                    <TableCell>
                      <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-xs text-white font-medium">{(page - 1) * rowsPerPage + index + 1}</span>
                      </div>
                    </TableCell>
                    {columns.map((column) => (
                      <TableCell key={column.key} className={column.className || ''}>
                        {renderCellContent(column, row)}
                      </TableCell>
                    ))}
                    {showActions && (
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-gray-100">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {onView && (
                              <DropdownMenuItem onClick={() => onView(row.id)}>
                                <Eye className="w-4 h-4 mr-2" />
                                Voir
                              </DropdownMenuItem>
                            )}
                            {onEdit && (
                              <DropdownMenuItem onClick={() => onEdit(row.id)}>
                                <Edit className="w-4 h-4 mr-2" />
                                Modifier
                              </DropdownMenuItem>
                            )}
                            {customActions.map((action, actionIndex) => (
                              <DropdownMenuItem 
                                key={actionIndex}
                                onClick={() => action.onClick(row)}
                              >
                                {action.icon && <span className="w-4 h-4 mr-2">{action.icon}</span>}
                                {action.label}
                              </DropdownMenuItem>
                            ))}
                            {onDelete && (
                              <DropdownMenuItem 
                                onClick={() => onDelete(row)}
                                className="text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length + (showActions ? 2 : 1)} className="text-center py-12">
                    <div className="text-gray-500">
                      <div className="text-4xl mb-4">📋</div>
                      <p className="text-lg font-medium mb-2">{emptyMessage}</p>
                      <p className="text-sm text-gray-400">Aucun élément ne correspond à votre recherche</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {loading ? (
            Array.from({ length: rowsPerPage }).map((_, index) => (
              <div key={index} className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2"></div>
                <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
              </div>
            ))
          ) : paginatedData.length > 0 ? (
            paginatedData.map((row, index) => (
              <div 
                key={index} 
                className={`p-4 space-y-3 ${onRowClick ? 'cursor-pointer hover:bg-blue-50' : ''}`}
                onClick={() => onRowClick?.(row)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-xs text-white font-medium">{(page - 1) * rowsPerPage + index + 1}</span>
                    </div>
                    <span className="font-medium text-gray-900">
                      {renderCellContent(columns[0], row)}
                    </span>
                  </div>
                  {showActions && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {onView && (
                          <DropdownMenuItem onClick={() => onView(row)}>
                            <Eye className="w-4 h-4 mr-2" />
                            Voir
                          </DropdownMenuItem>
                        )}
                        {onEdit && (
                          <DropdownMenuItem onClick={() => onEdit(row)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                        )}
                        {customActions.map((action, actionIndex) => (
                          <DropdownMenuItem 
                            key={actionIndex}
                            onClick={() => action.onClick(row)}
                          >
                            {action.icon && <span className="w-4 h-4 mr-2">{action.icon}</span>}
                            {action.label}
                          </DropdownMenuItem>
                        ))}
                        {onDelete && (
                          <DropdownMenuItem 
                            onClick={() => onDelete(row)}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
                
                {columns.slice(1).map((column) => (
                  <div key={column.key} className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-500">
                      {column.label}
                    </span>
                    <span className="text-sm text-gray-900">
                      {renderCellContent(column, row)}
                    </span>
                  </div>
                ))}
              </div>
            ))
          ) : (
            <div className="p-12 text-center">
              <div className="text-gray-500">
                <div className="text-4xl mb-4">📋</div>
                <p className="text-lg font-medium mb-2">{emptyMessage}</p>
                <p className="text-sm text-gray-400">Aucun élément ne correspond à votre recherche</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600">
            Affichage de {((page - 1) * rowsPerPage) + 1} à {Math.min(page * rowsPerPage, sortedData.length)} sur {sortedData.length} résultats
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="border-gray-200 hover:border-gray-300"
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(prev => Math.max(1, prev - 1))}
              disabled={page === 1}
              className="border-gray-200 hover:border-gray-300"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex gap-1">
              {getPageNumbers().map((pageNumber, index) => (
                pageNumber === '...' ? (
                  <span key={`dots-${index}`} className="px-3 py-2 text-gray-400">
                    ...
                  </span>
                ) : (
                  <Button
                    key={pageNumber}
                    variant={page === pageNumber ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPage(Number(pageNumber))}
                    className={`min-w-[40px] ${
                      page === pageNumber 
                        ? 'bg-blue-600 text-white hover:bg-blue-700 border-blue-600' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {pageNumber}
                  </Button>
                )
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
              disabled={page === totalPages}
              className="border-gray-200 hover:border-gray-300"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className="border-gray-200 hover:border-gray-300"
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Summary */}
      {search && (
        <div className="text-xs text-gray-500 text-center bg-blue-50 p-2 rounded">
          {filteredData.length} résultat{filteredData.length > 1 ? 's' : ''} trouvé{filteredData.length > 1 ? 's' : ''} pour "{search}"
        </div>
      )}
    </div>
  );
}