import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Add,
  Edit,
  Search,
  FilterList,
  Clear,
  Sort,
  GetApp,
  Delete,
  Visibility,
} from '@mui/icons-material';
import ReturnForm from './ReturnForm';
import ReturnViewDialog from './ReturnViewDialog';
import { fetchReturns, deleteReturn } from '../../store/slices/returnSlice';

const ReturnsList = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { returns, pagination } = useSelector((state) => state.returns);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [returnToDelete, setReturnToDelete] = useState(null);

  const fetchReturnsData = useCallback(() => {
    const params = {
      page,
      limit: 20,
    };
    if (searchTerm) params.search = searchTerm;
    if (statusFilter) params.status = statusFilter;

    dispatch(fetchReturns(params));
  }, [dispatch, page, searchTerm, statusFilter]);

  useEffect(() => {
    fetchReturnsData();
  }, [fetchReturnsData]);

  const handleSearch = () => {
    setPage(1);
    fetchReturnsData();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setSortBy('date');
    setSortOrder('desc');
    setPage(1);
    fetchReturnsData();
  };

  const handleDeleteReturn = async (returnId) => {
    try {
      await dispatch(deleteReturn(returnId)).unwrap();
      fetchReturnsData();
    } catch (error) {
      console.error('Error deleting return:', error);
    }
  };

  const exportToCSV = () => {
    const csvData = returns.map((returnItem) => ({
      'Return ID': returnItem.id,
      'Bill ID': returnItem.billId,
      Customer: returnItem.customerName,
      Date: returnItem.returnDate,
      Amount: returnItem.totalAmount,
      Reason: returnItem.reason,
      Status: returnItem.status,
    }));

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      Object.keys(csvData[0]).join(',') + '\n' +
      csvData.map((row) => Object.values(row).join(',')).join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'returns_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box sx={{ width: '100%', height: '100%', overflow: 'visible' }}>
      <Typography variant="h4" gutterBottom>
        Returns Management
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Search returns..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={handleSearch}>
                      <Search />
                    </IconButton>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  label="Status"
                >
                  <MenuItem value="">All Status</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  label="Sort By"
                >
                  <MenuItem value="date">Date</MenuItem>
                  <MenuItem value="amount">Amount</MenuItem>
                  <MenuItem value="customer">Customer</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={1}>
              <IconButton
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
              >
                <Sort
                  sx={{ transform: sortOrder === 'desc' ? 'rotate(180deg)' : 'none' }}
                />
              </IconButton>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', gap: 1 }}>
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
              </Box>
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} md={6}>
              <Button
                variant="contained"
                startIcon={<Add />}
                size="small"
                sx={{ mr: 1 }}
                onClick={() => setFormOpen(true)}
              >
                New Return
              </Button>
              <Button
                variant="outlined"
                startIcon={<GetApp />}
                onClick={exportToCSV}
                size="small"
                sx={{ mr: 1 }}
              >
                Export
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
      >
        <Alert severity="info" sx={{ flex: 1, mr: 2 }}>
          Showing {returns?.length || 0} of {pagination?.total || 0} returns
          {searchTerm && ` for "${searchTerm}""`}
          {statusFilter && ` with ${statusFilter} status`}
        </Alert>
      </Box>

      <TableContainer component={Paper} sx={{ maxHeight: 'none', overflow: 'visible' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Return ID</TableCell>
              <TableCell>Bill ID</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Return Date</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Reason</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {returns?.map((returnItem) => (
              <TableRow
                key={returnItem._id}
                sx={{ '&:hover': { bgcolor: 'action.hover' } }}
              >
                <TableCell>
                  <Typography variant="subtitle2">
                    {returnItem.returnNumber || returnItem._id?.slice(-6)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {returnItem.originalBillNumber}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {returnItem.customerName}
                  </Typography>
                </TableCell>
                <TableCell>
                  {new Date(returnItem.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    PKR {returnItem.totalRefund?.toLocaleString() || 0}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {returnItem.items?.[0]?.reason || 'N/A'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label="completed" color="success" size="small" />
                </TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    title="View Details"
                    onClick={() => {
                      setSelectedReturn(returnItem);
                      setViewDialogOpen(true);
                    }}
                  >
                    <Visibility />
                  </IconButton>
                  {user?.role === 'admin' && (
                    <>
                      <IconButton
                        size="small"
                        title="Edit Return"
                        onClick={() => {
                          setSelectedReturn(returnItem);
                          setFormOpen(true);
                        }}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        title="Delete Return"
                        color="error"
                        onClick={() => {
                          setReturnToDelete(returnItem);
                          setDeleteDialogOpen(true);
                        }}
                      >
                        <Delete />
                      </IconButton>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
        <Pagination
          count={pagination?.totalPages || 1}
          page={page}
          onChange={(e, value) => setPage(value)}
          color="primary"
        />
      </Box>

      <ReturnForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setSelectedReturn(null);
        }}
        returnData={selectedReturn}
        onSuccess={() => {
          fetchReturnsData();
        }}
      />

      <ReturnViewDialog
        open={viewDialogOpen}
        onClose={() => {
          setViewDialogOpen(false);
          setSelectedReturn(null);
        }}
        returnData={selectedReturn}
      />

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete return {returnToDelete?.id}? This
            action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              handleDeleteReturn(returnToDelete?._id);
              setDeleteDialogOpen(false);
              setReturnToDelete(null);
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReturnsList;
