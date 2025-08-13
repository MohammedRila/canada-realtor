import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Bed, Bath, Square, MapPin, Camera } from 'lucide-react';
import { Link } from 'wouter';
import type { Property } from '@shared/schema';

interface PropertyCardProps {
  property: Property;
  onContact?: (property: Property) => void;
}

export default function PropertyCard({ property, onContact }: PropertyCardProps) {
  const formatPrice = (price: number, listingType: string) => {
    const formatter = new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0,
    });
    
    if (listingType === 'rent') {
      return `${formatter.format(price)}/month`;
    }
    return formatter.format(price);
  };

  const calculateSavings = (price: number, listingType: string) => {
    if (listingType === 'rent') return 'No Fees';
    
    const commissionRate = 0.05;
    const savings = price * commissionRate;
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0,
    }).format(savings);
  };

  const getListingBadgeColor = (listingType: string) => {
    return listingType === 'sale' ? 'bg-emerald-600' : 'bg-blue-600';
  };

  return (
    <Card className="property-card-hover overflow-hidden" data-testid={`card-property-${property.id}`}>
      <div className="relative">
        {/* Placeholder for property image */}
        <div className="w-full h-64 bg-slate-200 flex items-center justify-center">
          <div className="text-center text-slate-500">
            <Camera className="w-12 h-12 mx-auto mb-2" />
            <p className="text-sm">Property Image</p>
          </div>
        </div>
        
        <Badge 
          className={`absolute top-4 left-4 text-white ${getListingBadgeColor(property.listingType)}`}
          data-testid={`badge-listing-type-${property.id}`}
        >
          {property.listingType === 'sale' ? 'For Sale' : 'For Rent'}
        </Badge>
        
        <button className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 hover:bg-white transition-colors">
          <Heart className="w-4 h-4 text-slate-400 hover:text-red-500" />
        </button>
        
        {property.images && property.images.length > 0 && (
          <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded text-sm">
            <Camera className="w-3 h-3 mr-1 inline" />
            {property.images.length} photos
          </div>
        )}
      </div>
      
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-slate-900" data-testid={`text-price-${property.id}`}>
            {formatPrice(property.price, property.listingType)}
          </h3>
          <div className="text-right">
            <div className="text-sm text-slate-500">
              {property.listingType === 'rent' ? 'Direct Rental' : 'Est. Savings'}
            </div>
            <div className="text-emerald-600 font-semibold" data-testid={`text-savings-${property.id}`}>
              {calculateSavings(property.price, property.listingType)}
            </div>
          </div>
        </div>
        
        <p className="text-slate-600 mb-3" data-testid={`text-title-${property.id}`}>
          {property.title}
        </p>
        
        <div className="flex items-center text-sm text-slate-500 mb-3">
          <MapPin className="w-4 h-4 mr-1" />
          <span data-testid={`text-address-${property.id}`}>
            {property.address}, {property.postalCode}
          </span>
        </div>
        
        <div className="flex justify-between items-center text-sm text-slate-600 mb-4">
          <span className="flex items-center">
            <Bed className="w-4 h-4 mr-1" />
            {property.bedrooms} beds
          </span>
          <span className="flex items-center">
            <Bath className="w-4 h-4 mr-1" />
            {property.bathrooms} baths
          </span>
          <span className="flex items-center">
            <Square className="w-4 h-4 mr-1" />
            {property.squareFootage.toLocaleString()} sq ft
          </span>
        </div>
        
        {property.listingType === 'rent' && (
          <div className="mb-3">
            <div className="text-xs text-slate-500 mb-1">
              Lease: {property.leaseTermMonths || 12} months • 
              Utilities: {property.utilitiesIncluded ? 'Included' : 'Not Included'}
            </div>
          </div>
        )}
        
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-slate-300 rounded-full mr-2 flex items-center justify-center">
              <span className="text-xs font-medium text-slate-600">
                {property.ownerName.charAt(0)}
              </span>
            </div>
            <div>
              <div className="text-sm font-medium text-slate-900" data-testid={`text-owner-${property.id}`}>
                {property.ownerName}
              </div>
              <div className="text-xs text-slate-500">
                {property.listingType === 'rent' ? 'Landlord' : 'Owner'}
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <Link href={`/property/${property.id}`}>
              <Button 
                variant="outline" 
                size="sm"
                data-testid={`button-view-details-${property.id}`}
              >
                View Details
              </Button>
            </Link>
            {onContact && (
              <Button 
                size="sm"
                onClick={() => onContact(property)}
                data-testid={`button-contact-${property.id}`}
              >
                Contact
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
