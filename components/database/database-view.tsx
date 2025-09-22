"use client";

import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Badge,
  Checkbox,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui';
import {
  Plus,
  Filter,
  SortAsc,
  MoreHorizontal,
  Eye,
  EyeOff,
  Trash2,
  Edit3,
  Calendar,
  Grid3X3,
  List,
  BarChart3,
  Image as ImageIcon,
  ChevronDown,
  Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Database Property Types
export type DatabasePropertyType = 
  | 'title'
  | 'text' 
  | 'number'
  | 'select'
  | 'multi_select'
  | 'date'
  | 'person'
  | 'files'
  | 'checkbox'
  | 'url'
  | 'email'
  | 'phone_number'
  | 'formula'
  | 'relation'
  | 'rollup'
  | 'created_time'
  | 'created_by'
  | 'last_edited_time'
  | 'last_edited_by';

export interface DatabaseProperty {
  id: string;
  name: string;
  type: DatabasePropertyType;
  options?: {
    options?: Array<{ id: string; name: string; color: string }>;
    formula?: string;
    relation?: { database_id: string };
  };
  visible: boolean;
}

export interface DatabaseRecord {
  id: string;
  properties: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  lastEditedBy?: string;
}

export interface DatabaseViewConfig {
  id: string;
  name: string;
  type: 'table' | 'board' | 'calendar' | 'gallery' | 'list' | 'timeline';
  filter?: any[];
  sort?: any[];
  groupBy?: string;
}

// Property Type Icons
const PropertyIcons: Record<DatabasePropertyType, React.ComponentType<any>> = {
  title: Edit3,
  text: Edit3,
  number: BarChart3,
  select: ChevronDown,
  multi_select: ChevronDown,
  date: Calendar,
  person: Plus,
  files: ImageIcon,
  checkbox: Checkbox,
  url: Plus,
  email: Plus,
  phone_number: Plus,
  formula: Plus,
  relation: Plus,
  rollup: Plus,
  created_time: Calendar,
  created_by: Plus,
  last_edited_time: Calendar,
  last_edited_by: Plus,
};

// Property Value Renderer
function PropertyValue({ property, value, onChange }: {
  property: DatabaseProperty;
  value: any;
  onChange?: (value: any) => void;
}) {
  switch (property.type) {
    case 'title':
    case 'text':
      return (
        <Input
          value={value || ''}
          onChange={(e) => onChange?.(e.target.value)}
          className="border-none bg-transparent p-0 h-auto"
          placeholder={`Empty`}
        />
      );
    
    case 'number':
      return (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => onChange?.(parseFloat(e.target.value) || null)}
          className="border-none bg-transparent p-0 h-auto"
          placeholder="Empty"
        />
      );
    
    case 'select':
      const selectOption = property.options?.options?.find(opt => opt.id === value);
      return (
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger className="border-none bg-transparent p-0 h-auto w-fit">
            <SelectValue placeholder="Empty">
              {selectOption && (
                <Badge 
                  variant="secondary" 
                  className={`bg-${selectOption.color}-100 text-${selectOption.color}-800 border-${selectOption.color}-200`}
                >
                  {selectOption.name}
                </Badge>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {property.options?.options?.map(option => (
              <SelectItem key={option.id} value={option.id}>
                <Badge 
                  variant="secondary"
                  className={`bg-${option.color}-100 text-${option.color}-800 border-${option.color}-200`}
                >
                  {option.name}
                </Badge>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    
    case 'multi_select':
      const selectedOptions = (value || []).map((id: string) => 
        property.options?.options?.find(opt => opt.id === id)
      ).filter(Boolean);
      
      return (
        <div className="flex gap-1 flex-wrap">
          {selectedOptions.map((option: any) => (
            <Badge 
              key={option.id}
              variant="secondary"
              className={`bg-${option.color}-100 text-${option.color}-800 border-${option.color}-200`}
            >
              {option.name}
            </Badge>
          ))}
          {selectedOptions.length === 0 && <span className="text-muted-foreground">Empty</span>}
        </div>
      );
    
    case 'checkbox':
      return (
        <Checkbox
          checked={value || false}
          onCheckedChange={onChange}
        />
      );
    
    case 'date':
      return (
        <Input
          type="date"
          value={value || ''}
          onChange={(e) => onChange?.(e.target.value)}
          className="border-none bg-transparent p-0 h-auto w-fit"
        />
      );
    
    case 'person':
      return <span className="text-muted-foreground">{value || 'Empty'}</span>;
    
    case 'created_time':
    case 'last_edited_time':
      return <span className="text-sm text-muted-foreground">{value || 'Empty'}</span>;
    
    default:
      return <span className="text-muted-foreground">{value || 'Empty'}</span>;
  }
}

// Table View Component
function TableView({ 
  properties, 
  records, 
  onRecordUpdate, 
  onAddRecord,
  onAddProperty 
}: {
  properties: DatabaseProperty[];
  records: DatabaseRecord[];
  onRecordUpdate: (recordId: string, propertyId: string, value: any) => void;
  onAddRecord: () => void;
  onAddProperty: () => void;
}) {
  const visibleProperties = properties.filter(prop => prop.visible);
  
  return (
    <div className="w-full">
      <Table>
        <TableHeader>
          <TableRow>
            {visibleProperties.map((property) => {
              const Icon = PropertyIcons[property.type];
              return (
                <TableHead key={property.id} className="font-medium">
                  <div className="flex items-center gap-2">
                    <Icon size={16} />
                    {property.name}
                  </div>
                </TableHead>
              );
            })}
            <TableHead className="w-10">
              <Button variant="ghost" size="sm" onClick={onAddProperty}>
                <Plus size={16} />
              </Button>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => (
            <TableRow key={record.id}>
              {visibleProperties.map((property) => (
                <TableCell key={property.id}>
                  <PropertyValue
                    property={property}
                    value={record.properties[property.id]}
                    onChange={(value) => onRecordUpdate(record.id, property.id, value)}
                  />
                </TableCell>
              ))}
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>
                      <Edit3 size={16} className="mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Trash2 size={16} className="mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell colSpan={visibleProperties.length + 1}>
              <Button variant="ghost" onClick={onAddRecord} className="w-full justify-start">
                <Plus size={16} className="mr-2" />
                New row
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

// Board View Component
function BoardView({ 
  properties, 
  records, 
  groupByProperty 
}: {
  properties: DatabaseProperty[];
  records: DatabaseRecord[];
  groupByProperty?: DatabaseProperty;
}) {
  const groups = useMemo(() => {
    if (!groupByProperty) return { 'No Status': records };
    
    const grouped: Record<string, DatabaseRecord[]> = {};
    
    if (groupByProperty.type === 'select') {
      // Initialize with all options
      groupByProperty.options?.options?.forEach(option => {
        grouped[option.name] = [];
      });
    }
    
    records.forEach(record => {
      const value = record.properties[groupByProperty.id];
      let groupKey = 'No Status';
      
      if (groupByProperty.type === 'select' && value) {
        const option = groupByProperty.options?.options?.find(opt => opt.id === value);
        groupKey = option?.name || 'No Status';
      }
      
      if (!grouped[groupKey]) grouped[groupKey] = [];
      grouped[groupKey].push(record);
    });
    
    return grouped;
  }, [records, groupByProperty]);
  
  const titleProperty = properties.find(p => p.type === 'title');
  
  return (
    <div className="flex gap-6 overflow-x-auto pb-6">
      {Object.entries(groups).map(([groupName, groupRecords]) => (
        <div key={groupName} className="min-w-72 flex-shrink-0">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-medium text-sm text-muted-foreground">
              {groupName} ({groupRecords.length})
            </h3>
            <Button variant="ghost" size="sm">
              <Plus size={16} />
            </Button>
          </div>
          
          <div className="space-y-3">
            {groupRecords.map(record => (
              <div 
                key={record.id}
                className="bg-card border rounded-lg p-3 hover:shadow-sm cursor-pointer"
              >
                <div className="font-medium text-sm mb-2">
                  {titleProperty ? record.properties[titleProperty.id] || 'Untitled' : 'Untitled'}
                </div>
                
                <div className="space-y-2">
                  {properties.slice(0, 3).map(property => {
                    if (property.type === 'title' || !record.properties[property.id]) return null;
                    return (
                      <div key={property.id} className="text-xs">
                        <PropertyValue
                          property={property}
                          value={record.properties[property.id]}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// Main Database View Component
interface DatabaseViewProps {
  databaseId: string;
  initialProperties?: DatabaseProperty[];
  initialRecords?: DatabaseRecord[];
  initialView?: DatabaseViewConfig;
}

export function DatabaseView({ 
  databaseId, 
  initialProperties = [], 
  initialRecords = [],
  initialView
}: DatabaseViewProps) {
  const [properties, setProperties] = useState<DatabaseProperty[]>(initialProperties);
  const [records, setRecords] = useState<DatabaseRecord[]>(initialRecords);
  const [currentView, setCurrentView] = useState<DatabaseViewConfig>(
    initialView || {
      id: '1',
      name: 'All',
      type: 'table'
    }
  );
  const [searchTerm, setSearchTerm] = useState('');
  
  // Sample data if empty
  React.useEffect(() => {
    if (properties.length === 0) {
      setProperties([
        {
          id: '1',
          name: 'Name',
          type: 'title',
          visible: true
        },
        {
          id: '2',
          name: 'Status',
          type: 'select',
          options: {
            options: [
              { id: '1', name: 'Not Started', color: 'gray' },
              { id: '2', name: 'In Progress', color: 'blue' },
              { id: '3', name: 'Complete', color: 'green' }
            ]
          },
          visible: true
        },
        {
          id: '3',
          name: 'Due Date',
          type: 'date',
          visible: true
        },
        {
          id: '4',
          name: 'Priority',
          type: 'select',
          options: {
            options: [
              { id: '1', name: 'Low', color: 'green' },
              { id: '2', name: 'Medium', color: 'yellow' },
              { id: '3', name: 'High', color: 'red' }
            ]
          },
          visible: true
        }
      ]);
      
      setRecords([
        {
          id: '1',
          properties: {
            '1': 'Task 1',
            '2': '1',
            '3': '2024-09-25',
            '4': '3'
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '2',
          properties: {
            '1': 'Task 2',
            '2': '2',
            '3': '2024-09-30',
            '4': '2'
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]);
    }
  }, [properties.length]);
  
  const handleRecordUpdate = (recordId: string, propertyId: string, value: any) => {
    setRecords(prev => prev.map(record => 
      record.id === recordId 
        ? { 
            ...record, 
            properties: { ...record.properties, [propertyId]: value },
            updatedAt: new Date().toISOString()
          }
        : record
    ));
  };
  
  const handleAddRecord = () => {
    const newRecord: DatabaseRecord = {
      id: Math.random().toString(36).substr(2, 9),
      properties: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setRecords(prev => [...prev, newRecord]);
  };
  
  const handleAddProperty = () => {
    const newProperty: DatabaseProperty = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Property',
      type: 'text',
      visible: true
    };
    setProperties(prev => [...prev, newProperty]);
  };
  
  const filteredRecords = records.filter(record => {
    if (!searchTerm) return true;
    return Object.values(record.properties).some(value => 
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    );
  });
  
  const groupByProperty = properties.find(p => p.id === currentView.groupBy);
  
  return (
    <div className="w-full h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-semibold">Database</h1>
          
          {/* View Selector */}
          <div className="flex gap-1 border rounded-lg p-1">
            {[
              { type: 'table', icon: Grid3X3, label: 'Table' },
              { type: 'board', icon: Calendar, label: 'Board' },
              { type: 'calendar', icon: Calendar, label: 'Calendar' },
              { type: 'gallery', icon: ImageIcon, label: 'Gallery' },
              { type: 'list', icon: List, label: 'List' }
            ].map(({ type, icon: Icon, label }) => (
              <Button
                key={type}
                variant={currentView.type === type ? "default" : "ghost"}
                size="sm"
                onClick={() => setCurrentView(prev => ({ ...prev, type: type as any }))}
              >
                <Icon size={16} className="mr-1" />
                {label}
              </Button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-64"
            />
          </div>
          
          {/* Filter & Sort */}
          <Button variant="outline" size="sm">
            <Filter size={16} className="mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <SortAsc size={16} className="mr-2" />
            Sort
          </Button>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 p-4 overflow-auto">
        {currentView.type === 'table' && (
          <TableView
            properties={properties}
            records={filteredRecords}
            onRecordUpdate={handleRecordUpdate}
            onAddRecord={handleAddRecord}
            onAddProperty={handleAddProperty}
          />
        )}
        
        {currentView.type === 'board' && (
          <BoardView
            properties={properties}
            records={filteredRecords}
            groupByProperty={groupByProperty}
          />
        )}
        
        {['calendar', 'gallery', 'list'].includes(currentView.type) && (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <div className="text-center">
              <Calendar size={48} className="mx-auto mb-4 opacity-50" />
              <p>{currentView.type.charAt(0).toUpperCase() + currentView.type.slice(1)} view coming soon!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}