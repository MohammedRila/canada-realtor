import { useState } from 'react';
import { useLocation } from 'wouter';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { insertPropertySchema } from '@shared/schema';
import Navigation from '@/components/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, 
  Home, 
  Building, 
  Building2, 
  DoorOpen, 
  Upload, 
  MapPin, 
  DollarSign,
  Bed,
  Bath,
  Square,
  Phone,
  Mail,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import type { InsertProperty } from '@shared/schema';

export default function ListPropertyPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedPropertyType, setSelectedPropertyType] = useState<string>('');
  const [selectedListingType, setSelectedListingType] = useState<string>('sale');

  const form = useForm<InsertProperty>({
    resolver: zodResolver(insertPropertySchema),
    defaultValues: {
      title: '',
      description: '',
      address: '',
      postalCode: '',
      price: 0,
      propertyType: 'condo',
      listingType: 'sale',
      bedrooms: 1,
      bathrooms: 1,
      squareFootage: 500,
      images: [],
      features: [],
      ownerName: user ? `${user.firstName} ${user.lastName}` : '',
      ownerEmail: user?.email || '',
      ownerPhone: '',
      isApproved: false,
      utilitiesIncluded: false,
    },
  });

  const createPropertyMutation = useMutation({
    mutationFn: async (data: InsertProperty) => {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication required');
      
      return apiRequest('POST', '/api/properties', data);
    },
    onSuccess: () => {
      toast({
        title: "Property listed successfully!",
        description: "Your property is now pending admin approval.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/properties'] });
      setLocation('/browse');
    },
    onError: (error: any) => {
      toast({
        title: "Failed to list property",
        description: error.message || "Please check your information and try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertProperty) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to list a property.",
        variant: "destructive",
      });
      setLocation('/login');
      return;
    }

    createPropertyMutation.mutate(data);
  };

  const propertyTypes = [
    { value: 'house', label: 'House', icon: Home },
    { value: 'condo', label: 'Condo', icon: Building },
    { value: 'townhouse', label: 'Townhouse', icon: Building2 },
    { value: 'apartment', label: 'Apartment', icon: DoorOpen },
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="text-center p-12">
            <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Authentication Required</h2>
            <p className="text-slate-600 mb-6">
              Please sign in to list your property on GTA HomeDirect.
            </p>
            <Button onClick={() => setLocation('/login')} size="lg">
              Sign In to Continue
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-slate-900 flex items-center">
            <Plus className="w-8 h-8 mr-3" />
            List Your Property
          </h1>
          <p className="text-slate-600 mt-2">
            No commission fees. Connect directly with buyers and renters.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Commission-Free Notice */}
        <Alert className="mb-8 bg-emerald-50 border-emerald-200">
          <CheckCircle className="h-4 w-4 text-emerald-600" />
          <AlertDescription className="text-emerald-800">
            <strong>Commission-Free Listing:</strong> No hidden fees or commission charges. 
            Keep 100% of your sale price and connect directly with buyers.
          </AlertDescription>
        </Alert>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Property Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Property Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="propertyType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Property Type</FormLabel>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {propertyTypes.map((type) => {
                          const Icon = type.icon;
                          return (
                            <button
                              key={type.value}
                              type="button"
                              onClick={() => {
                                field.onChange(type.value);
                                setSelectedPropertyType(type.value);
                              }}
                              className={`p-4 border-2 rounded-lg text-center transition-colors ${
                                field.value === type.value
                                  ? 'border-primary-600 bg-primary-50 text-primary-700'
                                  : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                              }`}
                              data-testid={`button-property-type-${type.value}`}
                            >
                              <Icon className="w-8 h-8 mx-auto mb-2" />
                              <div className="font-medium">{type.label}</div>
                            </button>
                          );
                        })}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="listingType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Listing Type</FormLabel>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="radio"
                            value="sale"
                            checked={field.value === 'sale'}
                            onChange={() => {
                              field.onChange('sale');
                              setSelectedListingType('sale');
                            }}
                            className="text-primary-600"
                            data-testid="radio-listing-type-sale"
                          />
                          <span>For Sale</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="radio"
                            value="rent"
                            checked={field.value === 'rent'}
                            onChange={() => {
                              field.onChange('rent');
                              setSelectedListingType('rent');
                            }}
                            className="text-primary-600"
                            data-testid="radio-listing-type-rent"
                          />
                          <span>For Rent</span>
                        </label>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Property Title</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., Modern 2BR Condo in King West" 
                            {...field}
                            data-testid="input-property-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {form.watch('listingType') === 'rent' ? 'Monthly Rent' : 'Sale Price'}
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
                            <Input
                              type="number"
                              placeholder={form.watch('listingType') === 'rent' ? '3200' : '850000'}
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              className="pl-10"
                              data-testid="input-price"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Location */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Location Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street Address</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="123 King Street W, Toronto, ON" 
                          {...field}
                          data-testid="input-address"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="postalCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Postal Code</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="M5V 3A8" 
                          {...field}
                          className="max-w-xs"
                          data-testid="input-postal-code"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Property Features */}
            <Card>
              <CardHeader>
                <CardTitle>Property Features</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="bedrooms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Bed className="w-4 h-4 mr-2" />
                          Bedrooms
                        </FormLabel>
                        <Select value={field.value?.toString()} onValueChange={(value) => field.onChange(Number(value))}>
                          <FormControl>
                            <SelectTrigger data-testid="select-bedrooms">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="0">Studio</SelectItem>
                            <SelectItem value="1">1</SelectItem>
                            <SelectItem value="2">2</SelectItem>
                            <SelectItem value="3">3</SelectItem>
                            <SelectItem value="4">4</SelectItem>
                            <SelectItem value="5">5+</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="bathrooms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Bath className="w-4 h-4 mr-2" />
                          Bathrooms
                        </FormLabel>
                        <Select value={field.value?.toString()} onValueChange={(value) => field.onChange(Number(value))}>
                          <FormControl>
                            <SelectTrigger data-testid="select-bathrooms">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="1">1</SelectItem>
                            <SelectItem value="1.5">1.5</SelectItem>
                            <SelectItem value="2">2</SelectItem>
                            <SelectItem value="2.5">2.5</SelectItem>
                            <SelectItem value="3">3</SelectItem>
                            <SelectItem value="4">4+</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="squareFootage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Square className="w-4 h-4 mr-2" />
                          Square Footage
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="1100"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            data-testid="input-square-footage"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe your property, its features, and neighborhood..."
                          rows={4}
                          {...field}
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Rental-specific fields */}
                {form.watch('listingType') === 'rent' && (
                  <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-medium text-blue-900">Rental Details</h4>
                    
                    <FormField
                      control={form.control}
                      name="leaseTermMonths"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lease Term (months)</FormLabel>
                          <Select value={field.value?.toString() || "12"} onValueChange={(value) => field.onChange(Number(value))}>
                            <FormControl>
                              <SelectTrigger className="max-w-xs">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="6">6 months</SelectItem>
                              <SelectItem value="12">12 months</SelectItem>
                              <SelectItem value="24">24 months</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="utilitiesIncluded"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox 
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-utilities-included"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Utilities Included</FormLabel>
                            <p className="text-sm text-slate-500">
                              Check if heat, hydro, water, or other utilities are included in rent
                            </p>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Images Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Upload className="w-5 h-5 mr-2" />
                  Property Images
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-slate-400 transition-colors">
                  <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-2">Drag and drop images here, or click to browse</p>
                  <p className="text-sm text-slate-500 mb-4">Support for JPG, PNG up to 10MB each</p>
                  <Button type="button" variant="outline" data-testid="button-upload-images">
                    Choose Files
                  </Button>
                  <p className="text-xs text-slate-500 mt-2">
                    Note: Image upload functionality will be available in the full version
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Phone className="w-5 h-5 mr-2" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="ownerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="John Doe" 
                            {...field}
                            data-testid="input-owner-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ownerPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input 
                            type="tel"
                            placeholder="(416) 555-0123" 
                            {...field}
                            data-testid="input-owner-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="ownerEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        <Mail className="w-4 h-4 mr-2" />
                        Email Address
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="john@example.com" 
                          {...field}
                          data-testid="input-owner-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Approval Notice */}
            <Alert className="bg-blue-50 border-blue-200">
              <AlertTriangle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                <strong>Approval Process:</strong> All listings are reviewed by our admin team before going live. 
                You'll receive an email confirmation once your property is approved, typically within 24 hours.
              </AlertDescription>
            </Alert>

            {/* Submit Button */}
            <div className="flex justify-center pt-6">
              <Button 
                type="submit" 
                size="lg"
                disabled={createPropertyMutation.isPending}
                className="px-12 py-4 text-lg"
                data-testid="button-create-listing"
              >
                {createPropertyMutation.isPending ? (
                  <div className="flex items-center">
                    <div className="loading-spinner mr-2" />
                    Creating Listing...
                  </div>
                ) : (
                  <>
                    <Plus className="w-5 h-5 mr-2" />
                    Create Listing
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
