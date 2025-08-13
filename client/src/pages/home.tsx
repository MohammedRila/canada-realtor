import { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useQuery } from '@tanstack/react-query';
import Navigation from '@/components/navigation';
import SearchFilters, { type SearchFiltersType } from '@/components/search-filters';
import PropertyCard from '@/components/property-card';
import MapComponent from '@/components/map-component';
import PriceAnalysisComponent from '@/components/price-analysis';
import Messaging from '@/components/messaging';
import SavingsCalculator from '@/components/savings-calculator';
import { useAuth } from '@/lib/auth';
import { 
  Search, 
  Plus, 
  Home, 
  BarChart3, 
  Star, 
  TrendingUp, 
  Shield,
  Users,
  MapPin,
  Calculator,
  MessageCircle,
  AlertTriangle
} from 'lucide-react';
import type { Property } from '@shared/schema';

export default function HomePage() {
  const { user } = useAuth();
  const [searchFilters, setSearchFilters] = useState<SearchFiltersType>({
    location: '',
    propertyType: '',
    listingType: '',
    priceRange: '',
    bedrooms: '',
    bathrooms: '',
    minSquareFootage: '',
  });

  // Fetch featured properties
  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ['/api/properties', { isApproved: true }],
  });

  const handleSearch = (filters: SearchFiltersType) => {
    setSearchFilters(filters);
    // In a real app, this would navigate to browse page with filters
    window.location.href = '/browse';
  };

  const featuredProperties = properties.slice(0, 6);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      {/* Hero Section */}
      <section 
        className="relative hero-gradient text-white py-20"
        style={{
          backgroundImage: `linear-gradient(rgba(59, 130, 246, 0.8), rgba(37, 99, 235, 0.8)), url('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1950&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="hero-title">
              Buy & Sell Homes<br />
              <span className="text-emerald-400">Commission-Free</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
              Connect directly with buyers and sellers in the Greater Toronto Area. 
              Save thousands in realtor commissions.
            </p>
            
            {/* Savings Calculator Widget */}
            <div className="max-w-md mx-auto mb-8">
              <SavingsCalculator />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/browse">
                <Button 
                  size="lg" 
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 text-lg"
                  data-testid="button-browse-properties"
                >
                  <Search className="w-5 h-5 mr-2" />
                  Browse Properties
                </Button>
              </Link>
              <Link href="/list-property">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white border-white/30 px-8 py-4 text-lg"
                  data-testid="button-list-property"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  List Your Property
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Legal Disclaimer Banner */}
      <Alert className="bg-amber-50 border-amber-200 mx-4 mt-4 mb-8">
        <AlertTriangle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          <strong>Legal Disclaimer:</strong> This platform is not a real estate brokerage. All transactions are between users. The platform holds no liability for any agreements or disputes.
        </AlertDescription>
      </Alert>

      {/* Search Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <SearchFilters onSearch={handleSearch} />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Featured Properties */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-slate-900" data-testid="section-featured-properties">
              Featured Properties
            </h2>
            <div className="flex space-x-2">
              <Badge className="bg-primary-50 text-primary-600 hover:bg-primary-100">
                For Sale
              </Badge>
              <Badge variant="outline" className="bg-slate-100 text-slate-600 hover:bg-slate-200">
                For Rent
              </Badge>
            </div>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <Card key={i} className="animate-pulse">
                  <div className="h-64 bg-slate-200" />
                  <CardContent className="p-6">
                    <div className="h-4 bg-slate-200 rounded mb-2" />
                    <div className="h-4 bg-slate-200 rounded w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : featuredProperties.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
              
              <div className="text-center mt-8">
                <Link href="/browse">
                  <Button variant="outline" size="lg" data-testid="button-view-all-properties">
                    View All Properties 
                    <TrendingUp className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <Card className="p-12 text-center">
              <Home className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-600 mb-2">No Properties Available</h3>
              <p className="text-slate-500 mb-6">Be the first to list a property in our marketplace!</p>
              <Link href="/list-property">
                <Button data-testid="button-list-first-property">
                  <Plus className="w-4 h-4 mr-2" />
                  List Your Property
                </Button>
              </Link>
            </Card>
          )}
        </section>

        {/* Property Locations Map */}
        {featuredProperties.length > 0 && (
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 flex items-center">
              <MapPin className="w-8 h-8 mr-3" />
              Property Locations
            </h2>
            <Card>
              <CardContent className="p-0">
                <MapComponent properties={featuredProperties} height="400px" />
                <div className="p-4 bg-slate-50 flex justify-between items-center">
                  <div className="text-sm text-slate-600">
                    <span className="inline-flex items-center mr-4">
                      <span className="w-3 h-3 bg-emerald-500 rounded-full mr-2"></span>
                      For Sale
                    </span>
                    <span className="inline-flex items-center">
                      <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
                      For Rent
                    </span>
                  </div>
                  <Button variant="ghost" size="sm" className="text-primary-600">
                    <BarChart3 className="w-4 h-4 mr-1" />
                    View Market Analysis
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Price Analysis */}
        <section className="mb-12">
          <PriceAnalysisComponent />
        </section>

        {/* Messaging Section */}
        {user && (
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 flex items-center">
              <MessageCircle className="w-8 h-8 mr-3" />
              Recent Conversations
            </h2>
            <Messaging />
          </section>
        )}

        {/* Features Section */}
        <section className="mb-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Choose GTA HomeDirect?</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              The first commission-free real estate marketplace in the Greater Toronto Area
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calculator className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Save Thousands</h3>
              <p className="text-slate-600">
                Eliminate 5% commission fees and save tens of thousands on your property transaction.
              </p>
            </Card>
            
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Direct Connection</h3>
              <p className="text-slate-600">
                Connect directly with buyers and sellers without intermediaries or hidden fees.
              </p>
            </Card>
            
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">AI Price Analysis</h3>
              <p className="text-slate-600">
                Get accurate property valuations with our AI-powered market analysis tools.
              </p>
            </Card>
            
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-amber-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Secure Platform</h3>
              <p className="text-slate-600">
                Safe and secure platform with verified listings and protected communications.
              </p>
            </Card>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <h3 className="text-2xl font-bold mb-4 flex items-center">
                <Home className="w-6 h-6 mr-2" />
                GTA HomeDirect
              </h3>
              <p className="text-slate-300 mb-4 max-w-md">
                The commission-free real estate marketplace connecting buyers and sellers directly in the Greater Toronto Area.
              </p>
              <div className="flex space-x-4">
                <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                  <Star className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                  <Users className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                  <MessageCircle className="w-5 h-5" />
                </Button>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-slate-300">
                <li><Link href="/browse" className="hover:text-white transition-colors">Browse Properties</Link></li>
                <li><Link href="/list-property" className="hover:text-white transition-colors">List Property</Link></li>
                <li><Link href="#analysis" className="hover:text-white transition-colors">Price Analysis</Link></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#help" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#contact" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#terms" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
            <p>&copy; 2024 GTA HomeDirect. All rights reserved.</p>
            <p className="mt-2 text-sm">
              <strong>Disclaimer:</strong> This platform is not a real estate brokerage. 
              All transactions are between users. The platform holds no liability for any agreements or disputes.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
