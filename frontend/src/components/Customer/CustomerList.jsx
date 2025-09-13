import React, { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Pagination,
  Avatar,
  Divider,
  Grid,
} from '@mui/material';
import {
  Add,
  Edit,
  Search,
  FilterList,
  Person,
  Phone,
  Email,
  LocationOn,
  Clear,
  Sort,
  GetApp,
  Print,
  Visibility,
} from '@mui/icons-material';
import { getCustomers } from '../../services/customerService';

const CustomerList = () => {
  const { user } = useSelector((state) => state.auth);

  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedCustomers, setSelectedCustomers] = useState([]);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        search: searchTerm,
        status: statusFilter,
        sortBy,
        sortOrder,
      };

      const response = await getCustomers(params);
      setCustomers(response.customers || []);
      setTotalPages(response.totalPages || 1);
      setTotal(response.total || 0);
    } catch (error) {
      console.error('Error fetching customers:', error);
      setCustomers([]);
      setTotalPages(1);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, statusFilter, sortBy, sortOrder]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const sortOptions = [
    { value: 'name', label: 'Name' },
    { value: 'totalPurchases', label: 'Total Purchases' },
    { value: 'lastVisit', label: 'Last Visit' },
    { value: 'joinDate', label: 'Join Date' },
    { value: 'outstandingDues', label: 'Outstanding Dues' },
  ];

  const handleSearch = () => {
    setPage(1);
    fetchCustomers();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setSortBy('name');
    setSortOrder('asc');
    setPage(1);
    fetchCustomers();
  };

  const handleEditCustomer = (customer) => {
    setSelectedCustomer(customer);
    setEditDialogOpen(true);
  };

  const handleViewCustomer = (customer) => {
    setSelectedCustomer(customer);
    setViewDialogOpen(true);
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedCustomers(customers.map((c) => c._id));
    } else {
      setSelectedCustomers([]);
    }
  };

  const handleSelectCustomer = (customerId, checked) => {
    if (checked) {
      setSelectedCustomers((prev) => [...prev, customerId]);
    } else {
      setSelectedCustomers((prev) => prev.filter((id) => id !== customerId));
    }
  };

  const getStatusChip = (status) => {
    const statusConfig = {
      active: { label: 'Active', color: 'success' },
      inactive: { label: 'Inactive', color: 'default' },
      vip: { label: 'VIP', color: 'primary' },
    };
    return statusConfig[status] || { label: 'Unknown', color: 'default' };
  };

  const exportToCSV = () => {
    const csvData = customers.map((customer) => ({
      Name: customer.name,
      Phone: customer.phone,
      Email: customer.email,
      'Total Purchases (PKR)': customer.totalPurchases,
      'Last Visit': new Date(customer.lastVisit).toLocaleDateString(),
      Status: customer.status,
      'Outstanding Dues (PKR)': customer.outstandingDues,
    }));

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      Object.keys(csvData[0]).join(',') + 
      '\n' +
      csvData.map((row) => Object.values(row).join(',')).join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'customers_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '50vh',
        }}
      >
        <Typography>Loading customers...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Customer Management
      </Typography>

      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Search color="primary" />
                <TextField
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  fullWidth
                />
                <FormControl fullWidth sx={{ mt: 2 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status"
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                    <MenuItem value="vip">VIP</MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth sx={{ mt: 2 }}>
                  <InputLabel>Sort By</InputLabel>
                  <Select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    label="Sort By"
                  >
                    {sortOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  justifyContent: 'flex-end',
                  flexWrap: 'wrap',
                }}
              >
                <IconButton
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
                >
                  <Sort
                    sx={{ transform: sortOrder === 'desc' ? 'rotate(180deg)' : 'none' }}
                  />
                </IconButton>
                <Button
                  variant="outlined"
                  onClick={handleSearch}
                  startIcon={<FilterList />}
                  size="small"
                >
                  Apply
                </Button>
                <IconButton
                  onClick={handleClearFilters}
                  title="Clear Filters"
                  size="small"
                >
                  <Clear />
                </IconButton>
                <IconButton onClick={exportToCSV} title="Export to CSV">
                  <GetApp />
                </IconButton>
                <IconButton onClick={() => window.print()} title="Print">
                  <Print />
                </IconButton>
                {user?.role === 'admin' && (
                  <Button
                    variant="contained"
                    onClick={() => setAddDialogOpen(true)}
                    startIcon={<Add />}
                    size="small"
                  >
                    Add Customer
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
      >
        <Alert severity="info" sx={{ flex: 1, mr: 2 }}>
          Showing {customers.length} of {total} customers
          {searchTerm && ` for "${searchTerm}"`}
          {statusFilter && ` with ${statusFilter} status`}
        </Alert>
        {customers.length > 0 && (
          <Typography variant="body2" color="textSecondary">
            Sorted by {sortOptions.find((opt) => opt.value === sortBy)?.label} (
            {sortOrder})
          </Typography>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <input
                  type="checkbox"
                  checked={
                    selectedCustomers.length === customers.length &&
                    customers.length > 0
                  }
                  onChange={(e) => handleSelectAll(e.target.checked)}
                />
              </TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Total Purchases</TableCell>
              <TableCell>Last Visit</TableCell>
              <TableCell>Outstanding Dues</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {customers.map((customer) => {
              const statusConfig = getStatusChip(customer.status);
              return (
                <TableRow
                  key={customer._id}
                  sx={{
                    bgcolor:
                      selectedCustomers.includes(customer._id)
                        ? 'action.selected'
                        : 'inherit',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <TableCell padding="checkbox">
                    <input
                      type="checkbox"
                      checked={selectedCustomers.includes(customer._id)}
                      onChange={(e) =>
                        handleSelectCustomer(customer._id, e.target.checked)
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {customer.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2">
                          {customer.name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Member since{' '}
                          {new Date(customer.joinDate).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                      >
                        <Phone fontSize="small" /> {customer.phone}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="textSecondary"
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                      >
                        <Email fontSize="small" /> {customer.email}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                      PKR {customer.totalPurchases.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {customer.totalBills} bills • Avg: PKR {customer.averageBill}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {new Date(customer.lastVisit).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      color={
                        customer.outstandingDues > 0
                          ? 'error.main'
                          : 'success.main'
                      }
                      sx={{ fontWeight: 'bold' }}
                    >
                      PKR{' '}
                      {customer.outstandingDues.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={statusConfig.label}
                      color={statusConfig.color}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => handleViewCustomer(customer)}
                      title="View Details"
                    >
                      <Visibility />
                    </IconButton>
                    {user?.role === 'admin' && (
                      <IconButton
                        size="small"
                        onClick={() => handleEditCustomer(customer)}
                        title="Edit Customer"
                      >
                        <Edit />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
        <Pagination
          count={totalPages}
          page={page}
          onChange={(e, value) => setPage(value)}
          color="primary"
        />
      </Box>

      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Customer Details</DialogTitle>
        <DialogContent>
          {selectedCustomer && (
            <Box>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Personal Information
                      </Typography>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2,
                          mb: 2,
                        }}
                      >
                        <Avatar
                          sx={{
                            bgcolor: 'primary.main',
                            width: 56,
                            height: 56,
                          }}
                        >
                          {selectedCustomer.name.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="h6">
                            {selectedCustomer.name}
                          </Typography>
                          <Chip
                            label={getStatusChip(selectedCustomer.status).label}
                            color={getStatusChip(selectedCustomer.status).color}
                            size="small"
                          />
                        </Box>
                      </Box>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        <Phone fontSize="small" sx={{ mr: 1 }} />
                        {selectedCustomer.phone}
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        <Email fontSize="small" sx={{ mr: 1 }} />
                        {selectedCustomer.email}
                      </Typography>
                      <Typography variant="body2">
                        <LocationOn fontSize="small" sx={{ mr: 1 }} />
                        {selectedCustomer.address}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Purchase History
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="textSecondary">
                            Total Purchases
                          </Typography>
                          <Typography variant="h6" color="primary">
                            PKR {selectedCustomer.totalPurchases.toLocaleString()}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="textSecondary">
                            Total Bills
                          </Typography>
                          <Typography variant="h6">
                            {selectedCustomer.totalBills}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="textSecondary">
                            Average Bill
                          </Typography>
                          <Typography variant="h6">
                            PKR {selectedCustomer.averageBill}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="textSecondary">
                            Outstanding Dues
                          </Typography>
                          <Typography
                            variant="h6"
                            color={
                              selectedCustomer.outstandingDues > 0
                                ? 'error.main'
                                : 'success.main'
                            }
                          >
                            PKR{' '}
                            {selectedCustomer.outstandingDues.toLocaleString()}
                          </Typography>
                        </Grid>
                      </Grid>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="body2" color="textSecondary">
                        Member Since:{ ' '}
                        {new Date(selectedCustomer.joinDate).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Last Visit:{ ' '}
                        {new Date(selectedCustomer.lastVisit).toLocaleDateString()}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
          {user?.role === 'admin' && (
            <Button
              variant="contained"
              onClick={() => {
                setViewDialogOpen(false);
                handleEditCustomer(selectedCustomer);
              }}
            >
              Edit Customer
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerList;
