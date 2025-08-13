import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import Navigation from '@/components/navigation';
import SearchFilters, { type SearchFiltersType } from '@/components/search-filters';
import PropertyCard from '@/components/property-card';
import MapComponent from '@/components/map-component';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  LayoutGrid, 
  List, 
  Map, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Home, 
  Search,
  MessageCircle
} from 'lucide-react';
import type { Property } from '@shared/schema';

type ViewMode = 'grid' | 'list' | 'map';
type SortOption = 'price-asc' | 'price-desc' | 'newest' | 'oldest';

export default function BrowsePage() {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [filters, setFilters] = useState<SearchFiltersType>({
    location: '',
    propertyType: '',
    listingType: '',
    priceRange: '',
    bedrooms: '',
    bathrooms: '',
    minSquareFootage: '',
  });

  // Build query parameters from filters
  const buildQueryParams = () => {
    const params = new URLSearchParams();
    
    if (filters.propertyType) params.append('propertyType', filters.propertyType);
    if (filters.listingType) params.append('listingType', filters.listingType);
    if (filters.location) params.append('postalCode', filters.location);
    if (filters.bedrooms) params.append('bedrooms', filters.bedrooms);
    if (filters.bathrooms) params.append('bathrooms', filters.bathrooms);
    
    // Handle price range
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-');
      if (min) params.append('minPrice', min);
      if (max && max !== '') params.append('maxPrice', max);
    }
    
    params.append('isApproved', 'true');
    
    return params.toString();
  };

  // Fetch properties based on filters
  const { data: properties = [], isLoading, refetch } = useQuery<Property[]>({
    queryKey: ['/api/properties', buildQueryParams()],
    queryFn: async () => {
      const queryString = buildQueryParams();
      const response = await fetch(`/api/properties?${queryString}`);
      if (!response.ok) {
        throw new Error('Failed to fetch properties');
      }
      return response.json();
    },
  });

  // Sort properties based on selected option
  const sortedProperties = [...properties].sort((a, b) => {
    switch (sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      default:
        return 0;
    }
  });

  const handleSearch = (newFilters: SearchFiltersType) => {
    setFilters(newFilters);
  };

  const handleContactProperty = (property: Property) => {
    toast({
      title: "Contact feature",
      description: `Messaging system would open for ${property.title}`,
    });
  };

  const getSortLabel = (option: SortOption) => {
    switch (option) {
      case 'price-asc': return 'Price: Low to High';
      case 'price-desc': return 'Price: High to Low';
      case 'newest': return 'Newest First';
      case 'oldest': return 'Oldest First';
      default: return 'Sort';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center">
                <Search className="w-8 h-8 mr-3" />
                Browse Properties
              </h1>
              <p className="text-slate-600 mt-2">
                Discover commission-free real estate in the Greater Toronto Area
              </p>
            </div>
            <Badge variant="outline" className="text-lg px-4 py-2">
              {sortedProperties.length} {sortedProperties.length === 1 ? 'Property' : 'Properties'}
            </Badge>
          </div>
        </div>
      </div>

      {/* Search Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <SearchFilters onSearch={handleSearch} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          {/* View Mode Toggle */}
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-slate-700">View:</span>
            <div className="flex rounded-lg border border-slate-200 p-1">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                data-testid="button-view-grid"
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                data-testid="button-view-list"
              >
                <List className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'map' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('map')}
                data-testid="button-view-map"
              >
                <Map className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Sort Options */}
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-slate-700">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="form-input text-sm rounded-lg border-slate-300"
              data-testid="select-sort-by"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="loading-spinner mx-auto mb-4" />
              <p className="text-slate-600">Loading properties...</p>
            </div>
          </div>
        ) : sortedProperties.length === 0 ? (
          <Card className="p-12 text-center">
            <Home className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-600 mb-2">No Properties Found</h3>
            <p className="text-slate-500 mb-6">
              Try adjusting your search filters to find more properties.
            </p>
            <Button onClick={() => setFilters({
              location: '',
              propertyType: '',
              listingType: '',
              priceRange: '',
              bedrooms: '',
              bathrooms: '',
              minSquareFootage: '',
            })}>
              Clear Filters
            </Button>
          </Card>
        ) : (
          <>
            {viewMode === 'map' ? (
              <Card>
                <CardContent className="p-0">
                  <MapComponent properties={sortedProperties} height="600px" />
                </CardContent>
              </Card>
            ) : (
              <div className={
                viewMode === 'grid' 
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                  : 'space-y-6'
              }>
                {sortedProperties.map((property) => (
                  <div key={property.id} className={viewMode === 'list' ? 'max-w-none' : ''}>
                    <PropertyCard 
                      property={property} 
                      onContact={handleContactProperty}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Load More / Pagination */}
            {sortedProperties.length > 0 && (
              <div className="text-center mt-12">
                <p className="text-slate-600 mb-4">
                  Showing {sortedProperties.length} properties
                </p>
                <Button variant="outline" onClick={() => refetch()}>
                  Refresh Results
                </Button>
              </div>
            )}
          </>
        )}

        {/* Quick Stats */}
        {sortedProperties.length > 0 && (
          <Card className="mt-8 bg-gradient-to-r from-primary-50 to-blue-50 border-primary-200">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Market Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary-600">
                    {sortedProperties.filter(p => p.listingType === 'sale').length}
                  </div>
                  <div className="text-sm text-slate-600">For Sale</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {sortedProperties.filter(p => p.listingType === 'rent').length}
                  </div>
                  <div className="text-sm text-slate-600">For Rent</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-emerald-600">
                    {Math.round(sortedProperties.reduce((sum, p) => sum + p.price, 0) / sortedProperties.length).toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-600">Avg Price</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-amber-600">
                    {Math.round(sortedProperties.reduce((sum, p) => sum + p.squareFootage, 0) / sortedProperties.length).toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-600">Avg Sq Ft</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
