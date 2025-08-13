import { useState } from 'react';
import { useParams, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Navigation from '@/components/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/lib/auth';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft,
  Bed,
  Bath,
  Square,
  MapPin,
  Calendar,
  Heart,
  Share2,
  MessageCircle,
  Phone,
  Mail,
  Home,
  DollarSign,
  Camera,
  Star,
  CheckCircle,
  Clock
} from 'lucide-react';
import type { Property, Conversation } from '@shared/schema';

export default function PropertyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isFavorited, setIsFavorited] = useState(false);

  // Fetch property details
  const { data: property, isLoading } = useQuery<Property>({
    queryKey: ['/api/properties', id],
    enabled: !!id,
  });

  // Create conversation mutation
  const createConversationMutation = useMutation({
    mutationFn: async () => {
      if (!user || !property) throw new Error('Authentication required');
      
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication required');
      
      return apiRequest('POST', '/api/conversations', {
        sellerId: property.userId,
        propertyId: property.id,
      });
    },
    onSuccess: (response) => {
      toast({
        title: "Conversation started",
        description: "You can now message the property owner.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to start conversation",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleContact = () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to contact property owners.",
        variant: "destructive",
      });
      return;
    }

    createConversationMutation.mutate();
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: property?.title,
        text: property?.description,
        url: window.location.href,
      });
    } catch (error) {
      // Fallback to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied",
        description: "Property link copied to clipboard.",
      });
    }
  };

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
    if (listingType === 'rent') return 'Direct Rental - No Fees';
    
    const commissionRate = 0.05;
    const savings = price * commissionRate;
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0,
    }).format(savings);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-1/4 mb-6" />
            <div className="h-96 bg-slate-200 rounded mb-6" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-6 bg-slate-200 rounded w-3/4" />
                <div className="h-4 bg-slate-200 rounded w-full" />
                <div className="h-4 bg-slate-200 rounded w-5/6" />
              </div>
              <div className="space-y-4">
                <div className="h-32 bg-slate-200 rounded" />
                <div className="h-24 bg-slate-200 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="text-center p-12">
            <Home className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Property Not Found</h2>
            <p className="text-slate-600 mb-6">
              The property you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/browse">
              <Button>Browse Properties</Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Navigation */}
        <div className="mb-6">
          <Link href="/browse">
            <Button variant="ghost" className="text-slate-600 hover:text-slate-900">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Browse
            </Button>
          </Link>
        </div>

        {/* Property Images */}
        <div className="mb-8">
          <div className="relative h-96 bg-slate-200 rounded-xl overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-slate-500">
                <Camera className="w-16 h-16 mx-auto mb-4" />
                <p className="text-lg">Property Images</p>
                <p className="text-sm">High-quality photos would be displayed here</p>
              </div>
            </div>
            
            {/* Property Status Badge */}
            <Badge 
              className={`absolute top-4 left-4 text-white ${
                property.listingType === 'sale' ? 'bg-emerald-600' : 'bg-blue-600'
              }`}
            >
              {property.listingType === 'sale' ? 'For Sale' : 'For Rent'}
            </Badge>

            {/* Approval Status */}
            {property.isApproved ? (
              <Badge className="absolute top-4 right-4 bg-green-600 text-white">
                <CheckCircle className="w-3 h-3 mr-1" />
                Approved
              </Badge>
            ) : (
              <Badge className="absolute top-4 right-4 bg-amber-600 text-white">
                <Clock className="w-3 h-3 mr-1" />
                Pending Approval
              </Badge>
            )}

            {/* Action Buttons */}
            <div className="absolute bottom-4 right-4 flex space-x-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsFavorited(!isFavorited)}
                className="bg-white/90 backdrop-blur-sm"
              >
                <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : 'text-slate-600'}`} />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleShare}
                className="bg-white/90 backdrop-blur-sm"
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Property Header */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-2" data-testid="property-title">
                    {property.title}
                  </h1>
                  <div className="flex items-center text-slate-600 mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span data-testid="property-address">
                      {property.address}, {property.postalCode}
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-slate-500">
                    <Calendar className="w-4 h-4 mr-1" />
                    <span>Listed {new Date(property.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-slate-900 mb-1" data-testid="property-price">
                    {formatPrice(property.price, property.listingType)}
                  </div>
                  <div className="text-sm text-emerald-600 font-semibold">
                    {calculateSavings(property.price, property.listingType)}
                  </div>
                </div>
              </div>

              {/* Property Features */}
              <div className="flex flex-wrap gap-6 text-slate-600">
                <div className="flex items-center">
                  <Bed className="w-5 h-5 mr-2" />
                  <span className="font-medium">{property.bedrooms}</span>
                  <span className="ml-1">bed{property.bedrooms !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center">
                  <Bath className="w-5 h-5 mr-2" />
                  <span className="font-medium">{property.bathrooms}</span>
                  <span className="ml-1">bath{property.bathrooms !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center">
                  <Square className="w-5 h-5 mr-2" />
                  <span className="font-medium">{property.squareFootage.toLocaleString()}</span>
                  <span className="ml-1">sq ft</span>
                </div>
                <div className="flex items-center">
                  <Home className="w-5 h-5 mr-2" />
                  <span className="font-medium capitalize">{property.propertyType}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Description */}
            <div>
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Description</h2>
              <p className="text-slate-700 leading-relaxed" data-testid="property-description">
                {property.description}
              </p>
            </div>

            {/* Features */}
            {property.features && property.features.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-slate-900 mb-4">Features & Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {property.features.map((feature, index) => (
                    <div key={index} className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-emerald-500 mr-2" />
                      <span className="text-slate-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rental-specific details */}
            {property.listingType === 'rent' && (
              <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-blue-900">Rental Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-blue-700">Lease Term:</span>
                    <span className="font-medium">{property.leaseTermMonths || 12} months</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Utilities:</span>
                    <span className="font-medium">
                      {property.utilitiesIncluded ? 'Included' : 'Not Included'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Map Section */}
            <div>
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Location</h2>
              <Card>
                <CardContent className="p-0">
                  <div className="h-64 bg-slate-200 rounded-lg flex items-center justify-center">
                    <div className="text-center text-slate-500">
                      <MapPin className="w-12 h-12 mx-auto mb-2" />
                      <p className="text-lg">Interactive Map</p>
                      <p className="text-sm">Property location would be displayed here</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Contact Owner
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarFallback>
                      {property.ownerName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-slate-900" data-testid="owner-name">
                      {property.ownerName}
                    </div>
                    <div className="text-sm text-slate-500">
                      {property.listingType === 'rent' ? 'Landlord' : 'Property Owner'}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-slate-600">
                    <Mail className="w-4 h-4 mr-2" />
                    <span data-testid="owner-email">{property.ownerEmail}</span>
                  </div>
                  {property.ownerPhone && (
                    <div className="flex items-center text-slate-600">
                      <Phone className="w-4 h-4 mr-2" />
                      <span data-testid="owner-phone">{property.ownerPhone}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Button 
                    className="w-full" 
                    onClick={handleContact}
                    disabled={createConversationMutation.isPending || !property.isApproved}
                    data-testid="button-contact-owner"
                  >
                    {createConversationMutation.isPending ? (
                      <div className="flex items-center">
                        <div className="loading-spinner mr-2" />
                        Connecting...
                      </div>
                    ) : (
                      <>
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Send Message
                      </>
                    )}
                  </Button>

                  {!property.isApproved && (
                    <p className="text-xs text-amber-600 text-center">
                      Property pending approval
                    </p>
                  )}

                  {property.ownerPhone && (
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.open(`tel:${property.ownerPhone}`)}
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      Call Owner
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Savings Calculator */}
            <Card className="bg-emerald-50 border-emerald-200">
              <CardHeader>
                <CardTitle className="text-emerald-900 flex items-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Commission Savings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-emerald-700 mb-2">
                    {property.listingType === 'rent' ? 'No Fees' : calculateSavings(property.price, property.listingType)}
                  </div>
                  <p className="text-sm text-emerald-600">
                    {property.listingType === 'rent' 
                      ? 'Direct rental - no agent fees'
                      : 'Estimated commission savings vs traditional agents'
                    }
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Similar Properties */}
            <Card>
              <CardHeader>
                <CardTitle>Similar Properties</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-slate-500 text-center py-8">
                    Similar property recommendations would appear here based on location, 
                    price range, and property type.
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
