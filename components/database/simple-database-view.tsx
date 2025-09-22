"use client";

import React, { useState } from 'react';
import {
  Button,
  Input,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../ui';
import {
  Plus,
  Filter,
  SortAsc,
  MoreHorizontal,
  Edit3,
  Calendar,
  Grid3X3,
  List,
  BarChart3,
  Image as ImageIcon,
  Search,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Database Property Types
export type DatabasePropertyType = 
  | 'title'
  | 'text' 
  | 'number'
  | 'select'
  | 'date'
  | 'checkbox'
  | 'created_time'
  | 'last_edited_time';

export interface DatabaseProperty {
  id: string;
  name: string;
  type: DatabasePropertyType;
  options?: {
    options?: Array<{ id: string; name: string; color: string }>;
  };
  visible: boolean;
}

export interface DatabaseRecord {
  id: string;
  properties: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

// Property Value Renderer (Simplified)
function SimplePropertyValue({ property, value, onChange }: {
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
          placeholder="Empty"
          className="h-8"
        />
      );
    
    case 'number':
      return (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => onChange?.(parseFloat(e.target.value) || null)}
          placeholder="0"
          className="h-8"
        />
      );
    
    case 'select':
      const selectedOption = property.options?.options?.find(opt => opt.id === value);
      return (
        <div className="flex items-center gap-2">
          {selectedOption ? (
            <div className={`px-2 py-1 rounded text-xs bg-blue-100 text-blue-800 border border-blue-200`}>
              {selectedOption.name}
            </div>
          ) : (
            <span className="text-muted-foreground text-sm">Empty</span>
          )}
        </div>
      );
    
    case 'checkbox':
      return (
        <input
          type="checkbox"
          checked={value || false}
          onChange={(e) => onChange?.(e.target.checked)}
          className="h-4 w-4"
        />
      );
    
    case 'date':
      return (
        <Input
          type="date"
          value={value || ''}
          onChange={(e) => onChange?.(e.target.value)}
          className="h-8 w-32"
        />
      );
    
    case 'created_time':
    case 'last_edited_time':
      return <span className="text-xs text-muted-foreground">{value || 'N/A'}</span>;
    
    default:
      return <span className="text-muted-foreground text-sm">{value || 'Empty'}</span>;
  }
}

// Simplified Table View
function SimpleTableView({ 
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
    <div className="w-full overflow-x-auto">
      {/* Header */}
      <div className="flex border-b bg-gray-50 min-w-fit">
        {visibleProperties.map((property) => (
          <div key={property.id} className="flex-1 min-w-32 p-3 border-r font-medium text-sm">
            <div className="flex items-center gap-2">
              {property.type === 'title' && <Edit3 size={14} />}
              {property.type === 'text' && <Edit3 size={14} />}
              {property.type === 'number' && <BarChart3 size={14} />}
              {property.type === 'select' && <List size={14} />}
              {property.type === 'date' && <Calendar size={14} />}
              {property.type === 'checkbox' && <input type="checkbox" disabled className="h-3 w-3" />}
              {property.name}
            </div>
          </div>
        ))}
        <div className="w-10 p-3 border-r">
          <Button variant="ghost" size="sm" onClick={onAddProperty}>
            <Plus size={14} />
          </Button>
        </div>
      </div>
      
      {/* Records */}
      {records.map((record) => (
        <div key={record.id} className="flex border-b hover:bg-gray-50 min-w-fit">
          {visibleProperties.map((property) => (
            <div key={property.id} className="flex-1 min-w-32 p-2 border-r">
              <SimplePropertyValue
                property={property}
                value={record.properties[property.id]}
                onChange={(value) => onRecordUpdate(record.id, property.id, value)}
              />
            </div>
          ))}
          <div className="w-10 p-2 border-r">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal size={14} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>
                  <Edit3 size={14} className="mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Trash2 size={14} className="mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ))}
      
      {/* Add Row */}
      <div className="flex border-b">
        <div className="flex-1 p-3">
          <Button variant="ghost" onClick={onAddRecord} className="w-full justify-start">
            <Plus size={16} className="mr-2" />
            New row
          </Button>
        </div>
      </div>
    </div>
  );
}

// Simplified Board View
function SimpleBoardView({ 
  properties, 
  records
}: {
  properties: DatabaseProperty[];
  records: DatabaseRecord[];
}) {
  const titleProperty = properties.find(p => p.type === 'title');
  const statusProperty = properties.find(p => p.type === 'select');
  
  // Group by status
  const groups = React.useMemo(() => {
    if (!statusProperty) {
      return { 'All Items': records };
    }
    
    const grouped: Record<string, DatabaseRecord[]> = {
      'Not Started': [],
      'In Progress': [],
      'Complete': [],
      'No Status': []
    };
    
    records.forEach(record => {
      const statusValue = record.properties[statusProperty.id];
      const option = statusProperty.options?.options?.find(opt => opt.id === statusValue);
      const groupKey = option?.name || 'No Status';
      
      if (grouped[groupKey]) {
        grouped[groupKey].push(record);
      } else {
        grouped['No Status'].push(record);
      }
    });
    
    return grouped;
  }, [records, statusProperty]);
  
  return (
    <div className="flex gap-6 overflow-x-auto pb-6">
      {Object.entries(groups).map(([groupName, groupRecords]) => (
        <div key={groupName} className="min-w-72 flex-shrink-0">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {groupName} ({groupRecords.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {groupRecords.map(record => (
                <Card key={record.id} className="p-3 hover:shadow-sm cursor-pointer">
                  <div className="font-medium text-sm mb-2">
                    {titleProperty ? record.properties[titleProperty.id] || 'Untitled' : 'Untitled'}
                  </div>
                  
                  {/* Show other properties */}
                  <div className="space-y-1 text-xs text-muted-foreground">
                    {properties.slice(0, 2).map(property => {
                      if (property.type === 'title' || !record.properties[property.id]) return null;
                      return (
                        <div key={property.id}>
                          <span className="font-medium">{property.name}:</span> {record.properties[property.id]}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              ))}
              
              <Button variant="ghost" className="w-full justify-start">
                <Plus size={16} className="mr-2" />
                New
              </Button>
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}

// Main Component
interface SimpleDatabaseViewProps {
  databaseId: string;
}

export function SimpleDatabaseView({ databaseId }: SimpleDatabaseViewProps) {
  const [viewType, setViewType] = useState<'table' | 'board'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Sample data
  const [properties] = useState<DatabaseProperty[]>([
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
      type: 'checkbox',
      visible: true
    }
  ]);
  
  const [records, setRecords] = useState<DatabaseRecord[]>([
    {
      id: '1',
      properties: {
        '1': 'Task 1 - Implement Database System',
        '2': '2',
        '3': '2024-09-25',
        '4': true
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '2',
      properties: {
        '1': 'Task 2 - Build Editor Components',
        '2': '3',
        '3': '2024-09-30',
        '4': false
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '3',
      properties: {
        '1': 'Task 3 - Add Authentication',
        '2': '1',
        '3': '2024-10-05',
        '4': true
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]);
  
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
      properties: { '1': 'New Task' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setRecords(prev => [...prev, newRecord]);
  };
  
  const handleAddProperty = () => {
    console.log('Add property clicked');
  };
  
  const filteredRecords = records.filter(record => {
    if (!searchTerm) return true;
    return Object.values(record.properties).some(value => 
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    );
  });
  
  return (
    <div className="w-full h-full flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-semibold">📊 Project Database</h1>
          
          {/* View Toggle */}
          <div className="flex gap-1 border rounded-lg p-1">
            <Button
              variant={viewType === 'table' ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewType('table')}
            >
              <Grid3X3 size={16} className="mr-1" />
              Table
            </Button>
            <Button
              variant={viewType === 'board' ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewType('board')}
            >
              <List size={16} className="mr-1" />
              Board
            </Button>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search database..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-64"
            />
          </div>
          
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
        {viewType === 'table' ? (
          <SimpleTableView
            properties={properties}
            records={filteredRecords}
            onRecordUpdate={handleRecordUpdate}
            onAddRecord={handleAddRecord}
            onAddProperty={handleAddProperty}
          />
        ) : (
          <SimpleBoardView
            properties={properties}
            records={filteredRecords}
          />
        )}
      </div>
      
      {/* Status Bar */}
      <div className="border-t p-3 text-sm text-muted-foreground bg-muted/30">
        {filteredRecords.length} of {records.length} records • Database: {databaseId}
      </div>
    </div>
  );
}