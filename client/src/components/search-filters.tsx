import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Search, SlidersHorizontal, MapPin } from 'lucide-react';

interface SearchFiltersProps {
  onSearch: (filters: SearchFiltersType) => void;
  className?: string;
}

export interface SearchFiltersType {
  location: string;
  propertyType: string;
  listingType: string;
  priceRange: string;
  bedrooms: string;
  bathrooms: string;
  minSquareFootage: string;
}

export default function SearchFilters({ onSearch, className = "" }: SearchFiltersProps) {
  const [filters, setFilters] = useState<SearchFiltersType>({
    location: '',
    propertyType: '',
    listingType: '',
    priceRange: '',
    bedrooms: '',
    bathrooms: '',
    minSquareFootage: '',
  });
  
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleFilterChange = (key: keyof SearchFiltersType, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = () => {
    onSearch(filters);
  };

  return (
    <Card className={`bg-white shadow-lg border border-slate-200 ${className}`}>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Location
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Postal code or address"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="pl-10"
                data-testid="input-location"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Property Type
            </label>
            <Select value={filters.propertyType} onValueChange={(value) => handleFilterChange('propertyType', value)}>
              <SelectTrigger data-testid="select-property-type">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="house">House</SelectItem>
                <SelectItem value="condo">Condo</SelectItem>
                <SelectItem value="townhouse">Townhouse</SelectItem>
                <SelectItem value="apartment">Apartment</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Listing Type
            </label>
            <Select value={filters.listingType} onValueChange={(value) => handleFilterChange('listingType', value)}>
              <SelectTrigger data-testid="select-listing-type">
                <SelectValue placeholder="Buy & Rent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sale">For Sale</SelectItem>
                <SelectItem value="rent">For Rent</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-end">
            <Button 
              onClick={handleSearch} 
              className="w-full"
              data-testid="button-search"
            >
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </div>
        
        {/* Advanced Filters Toggle */}
        <div className="mt-4 text-center">
          <Button
            variant="ghost"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-primary-600 hover:text-primary-700"
            data-testid="button-advanced-filters"
          >
            <SlidersHorizontal className="w-4 h-4 mr-1" />
            Advanced Filters
          </Button>
        </div>
        
        {/* Advanced Filters Panel */}
        {showAdvanced && (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200" data-testid="advanced-filters">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Price Range
                </label>
                <Select value={filters.priceRange} onValueChange={(value) => handleFilterChange('priceRange', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any Price" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0-500000">Under $500k</SelectItem>
                    <SelectItem value="500000-750000">$500k - $750k</SelectItem>
                    <SelectItem value="750000-1000000">$750k - $1M</SelectItem>
                    <SelectItem value="1000000-1500000">$1M - $1.5M</SelectItem>
                    <SelectItem value="1500000-">Over $1.5M</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Bedrooms
                </label>
                <Select value={filters.bedrooms} onValueChange={(value) => handleFilterChange('bedrooms', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1+</SelectItem>
                    <SelectItem value="2">2+</SelectItem>
                    <SelectItem value="3">3+</SelectItem>
                    <SelectItem value="4">4+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Bathrooms
                </label>
                <Select value={filters.bathrooms} onValueChange={(value) => handleFilterChange('bathrooms', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1+</SelectItem>
                    <SelectItem value="2">2+</SelectItem>
                    <SelectItem value="3">3+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Min Square Footage
                </label>
                <Input
                  type="number"
                  placeholder="Min sq ft"
                  value={filters.minSquareFootage}
                  onChange={(e) => handleFilterChange('minSquareFootage', e.target.value)}
                  data-testid="input-min-sqft"
                />
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
