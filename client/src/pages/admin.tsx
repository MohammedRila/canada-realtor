import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Navigation from '@/components/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  Shield, 
  Users, 
  Home, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye, 
  TrendingUp, 
  AlertTriangle,
  BarChart3,
  Flag,
  Calendar
} from 'lucide-react';
import type { Property } from '@shared/schema';

interface AdminStats {
  totalListings: number;
  activeUsers: number;
  pendingApproval: number;
  reportedListings: number;
}

export default function AdminPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState('overview');

  // Fetch admin stats
  const { data: stats } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    enabled: user?.role === 'admin',
  });

  // Fetch pending properties
  const { data: pendingProperties = [], isLoading } = useQuery<Property[]>({
    queryKey: ['/api/admin/properties'],
    enabled: user?.role === 'admin',
  });

  // Approve property mutation
  const approvePropertyMutation = useMutation({
    mutationFn: async (propertyId: string) => {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication required');
      
      return apiRequest('PUT', `/api/admin/properties/${propertyId}/approve`, {});
    },
    onSuccess: () => {
      toast({
        title: "Property approved",
        description: "The property listing is now live.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/properties'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/properties'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to approve property",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Reject property mutation (delete)
  const rejectPropertyMutation = useMutation({
    mutationFn: async (propertyId: string) => {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication required');
      
      return apiRequest('DELETE', `/api/properties/${propertyId}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Property rejected",
        description: "The property listing has been removed.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/properties'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to reject property",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleApprove = (propertyId: string) => {
    approvePropertyMutation.mutate(propertyId);
  };

  const handleReject = (propertyId: string) => {
    if (confirm('Are you sure you want to reject this property listing? This action cannot be undone.')) {
      rejectPropertyMutation.mutate(propertyId);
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

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="text-center p-12">
            <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Authentication Required</h2>
            <p className="text-slate-600 mb-6">
              Please sign in to access the admin panel.
            </p>
          </Card>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="text-center p-12">
            <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Access Denied</h2>
            <p className="text-slate-600 mb-6">
              You don't have permission to access the admin panel.
            </p>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center">
                <Shield className="w-8 h-8 mr-3" />
                Admin Panel
              </h1>
              <p className="text-slate-600 mt-2">
                Manage listings and monitor platform activity
              </p>
            </div>
            <Badge className="bg-emerald-100 text-emerald-800 px-4 py-2 text-lg">
              <Shield className="w-4 h-4 mr-2" />
              Admin Access
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending">Pending Approval</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Admin Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-blue-700" data-testid="stat-total-listings">
                        {stats?.totalListings || 0}
                      </div>
                      <div className="text-sm text-blue-600">Total Listings</div>
                    </div>
                    <Home className="w-8 h-8 text-blue-600" />
                  </div>
                  <div className="text-xs text-slate-500 mt-2 flex items-center">
                    <TrendingUp className="w-3 h-3 text-emerald-500 mr-1" />
                    Active marketplace
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-emerald-50 border-emerald-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-emerald-700" data-testid="stat-active-users">
                        {stats?.activeUsers || 0}
                      </div>
                      <div className="text-sm text-emerald-600">Active Users</div>
                    </div>
                    <Users className="w-8 h-8 text-emerald-600" />
                  </div>
                  <div className="text-xs text-slate-500 mt-2 flex items-center">
                    <TrendingUp className="w-3 h-3 text-emerald-500 mr-1" />
                    Growing community
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-amber-50 border-amber-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-amber-700" data-testid="stat-pending-approval">
                        {stats?.pendingApproval || 0}
                      </div>
                      <div className="text-sm text-amber-600">Pending Approval</div>
                    </div>
                    <Clock className="w-8 h-8 text-amber-600" />
                  </div>
                  <div className="text-xs text-slate-500 mt-2 flex items-center">
                    <Clock className="w-3 h-3 text-amber-500 mr-1" />
                    Needs review
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-red-50 border-red-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-red-700" data-testid="stat-reported-listings">
                        {stats?.reportedListings || 0}
                      </div>
                      <div className="text-sm text-red-600">Reported Listings</div>
                    </div>
                    <Flag className="w-8 h-8 text-red-600" />
                  </div>
                  <div className="text-xs text-slate-500 mt-2 flex items-center">
                    <AlertTriangle className="w-3 h-3 text-red-500 mr-1" />
                    Requires attention
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col"
                    onClick={() => setSelectedTab('pending')}
                  >
                    <Clock className="w-6 h-6 mb-2" />
                    Review Pending Listings
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <BarChart3 className="w-6 h-6 mb-2" />
                    View Analytics
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Users className="w-6 h-6 mb-2" />
                    Manage Users
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-slate-600">New property listing submitted</span>
                    </div>
                    <span className="text-xs text-slate-400">2 hours ago</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm text-slate-600">User registration completed</span>
                    </div>
                    <span className="text-xs text-slate-400">4 hours ago</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                      <span className="text-sm text-slate-600">Property listing approved</span>
                    </div>
                    <span className="text-xs text-slate-400">6 hours ago</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pending" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Listings Pending Approval</h2>
              <Badge variant="outline" className="text-lg px-4 py-2">
                {pendingProperties.length} Pending
              </Badge>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="loading-spinner mx-auto mb-4" />
                  <p className="text-slate-600">Loading pending properties...</p>
                </div>
              </div>
            ) : pendingProperties.length === 0 ? (
              <Card className="p-12 text-center">
                <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-600 mb-2">All Caught Up!</h3>
                <p className="text-slate-500">No properties pending approval at this time.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {pendingProperties.map((property) => (
                  <Card key={property.id} className="border border-slate-200" data-testid={`pending-property-${property.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-20 h-20 bg-slate-200 rounded-lg flex items-center justify-center">
                            <Home className="w-8 h-8 text-slate-400" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-slate-900 mb-1" data-testid={`property-title-${property.id}`}>
                              {property.title}
                            </h4>
                            <p className="text-lg font-bold text-primary-600 mb-1">
                              {formatPrice(property.price, property.listingType)}
                            </p>
                            <p className="text-sm text-slate-600 mb-2">
                              {property.address}, {property.postalCode}
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-slate-500">
                              <span>{property.bedrooms} beds</span>
                              <span>{property.bathrooms} baths</span>
                              <span>{property.squareFootage} sq ft</span>
                            </div>
                            <div className="flex items-center mt-2">
                              <div className="w-6 h-6 bg-slate-300 rounded-full mr-2 flex items-center justify-center">
                                <span className="text-xs font-medium text-slate-600">
                                  {property.ownerName.charAt(0)}
                                </span>
                              </div>
                              <span className="text-sm text-slate-600">
                                Listed by {property.ownerName}
                              </span>
                              <Badge 
                                variant="outline" 
                                className={`ml-2 ${
                                  property.listingType === 'sale' 
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                    : 'bg-blue-50 text-blue-700 border-blue-200'
                                }`}
                              >
                                {property.listingType === 'sale' ? 'For Sale' : 'For Rent'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(`/property/${property.id}`, '_blank')}
                            data-testid={`button-review-${property.id}`}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            Review
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleApprove(property.id)}
                            disabled={approvePropertyMutation.isPending}
                            className="bg-emerald-600 hover:bg-emerald-700"
                            data-testid={`button-approve-${property.id}`}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleReject(property.id)}
                            disabled={rejectPropertyMutation.isPending}
                            data-testid={`button-reject-${property.id}`}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
              <Badge variant="outline" className="text-lg px-4 py-2">
                {stats?.activeUsers || 0} Active Users
              </Badge>
            </div>

            <Alert className="bg-blue-50 border-blue-200">
              <Users className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                User management features are coming soon. This will include user verification, 
                account suspension, and activity monitoring capabilities.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle>User Activity Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-slate-900">{stats?.activeUsers || 0}</div>
                    <div className="text-sm text-slate-600">Total Users</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-slate-900">
                      {Math.ceil((stats?.totalListings || 0) / (stats?.activeUsers || 1))}
                    </div>
                    <div className="text-sm text-slate-600">Avg Listings per User</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-slate-900">98%</div>
                    <div className="text-sm text-slate-600">User Satisfaction</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
