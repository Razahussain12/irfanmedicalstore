import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  Chip,
  Button,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  CircularProgress,
  Alert,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  Print as PrintIcon,
  Visibility as VisibilityIcon,
  FilterList as FilterListIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import {
  fetchBills,
  fetchBillById,
  clearCurrentBill,
} from '../../store/slices/billSlice';
import { showSnackbar } from '../../store/slices/notificationSlice';
import BillPrint from './BillPrint';

const BillsList = ({ onNewBillClick }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { bills, loading, error, total } = useSelector(
    (state) => state.bills
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    startDate: subDays(new Date(), 30),
    endDate: new Date(),
    paymentMethod: '',
  });

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedBill, setSelectedBill] = useState(null);
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const fetchBillsList = useCallback(() => {
    const params = {
      page: page + 1,
      limit: rowsPerPage,
      search: searchTerm,
      ...(filters.startDate && {
        startDate: format(startOfDay(filters.startDate), 'yyyy-MM-dd'),
      }),
      ...(filters.endDate && {
        endDate: format(endOfDay(filters.endDate), 'yyyy-MM-dd'),
      }),
      ...(filters.paymentMethod && {
        paymentMethod: filters.paymentMethod,
      }),
    };

    dispatch(fetchBills(params));
  }, [dispatch, page, rowsPerPage, searchTerm, filters]);

  useEffect(() => {
    fetchBillsList();
    return () => {
      dispatch(clearCurrentBill());
    };
  }, [dispatch, fetchBillsList]);

  const handleBillSelect = async (bill, preview = false) => {
    try {
      const resultAction = await dispatch(fetchBillById(bill._id));
      if (fetchBillById.fulfilled.match(resultAction)) {
        setSelectedBill(resultAction.payload);
        if (preview) setPreviewDialogOpen(true);
        else setPrintDialogOpen(true);
      }
    } catch {
      dispatch(
        showSnackbar({
          message: 'Failed to load bill details',
          variant: 'error',
        })
      );
    }
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchTerm(value);
    setPage(0);
  };

  const handleFilterChange = (filterName, value) => {
    let filterValue = value;

    if (filterName === 'startDate' && value) {
      filterValue = startOfDay(new Date(value));
    } else if (filterName === 'endDate' && value) {
      filterValue = endOfDay(new Date(value));
    }

    setFilters((prev) => ({
      ...prev,
      [filterName]: filterValue,
    }));

    if (page !== 0) {
      setPage(0);
    }
  };

  const clearFilters = () => {
    setFilters({
      startDate: subDays(new Date(), 30),
      endDate: new Date(),
      paymentMethod: '',
    });
    setSearchTerm('');
    setPage(0);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handlePrintBill = (e, bill) => {
    e.stopPropagation();
    handleBillSelect(bill, false);
  };

  const handlePreviewBill = (e, bill) => {
    e.stopPropagation();
    handleBillSelect(bill, true);
  };

  const handlePrintDialogClose = () => {
    setPrintDialogOpen(false);
    setSelectedBill(null);
  };

  const handlePreviewDialogClose = () => {
    setPreviewDialogOpen(false);
    setSelectedBill(null);
  };

  const handleNewBillClick = () => {
    if (onNewBillClick) {
      onNewBillClick();
    }
  };

  const getPaymentMethodColor = (method) => {
    if (!method) return 'default';

    switch (method.toLowerCase()) {
      case 'cash':
        return 'success';
      case 'card':
        return 'info';
      case 'online':
        return 'primary';
      default:
        return 'default';
    }
  };

  const ReceiptIcon = () => (
    <svg
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M19.5 3.5L18 2L16.5 3.5L15 2L13.5 3.5L12 2L10.5 3.5L9 2L7.5 3.5L6 2V22L7.5 20.5L9 22L10.5 20.5L12 22L13.5 20.5L15 22L16.5 20.5L18 22L19.5 20.5L21 22V2L19.5 3.5ZM19 19.09H5V4.91H19V19.09Z"
        fill="currentColor"
      />
      <path d="M8 10H16V12H8V10ZM8 14H16V16H8V14Z" fill="currentColor" />
    </svg>
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
      .format(amount)
      .replace('PKR', 'PKR ');
  };

  const handleRowClick = (bill) => {
    navigate(`/bills/${bill._id}`);
  };

  return (
    <Box sx={{ width: '100%', p: 3 }}>
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h5" component="h2">
            Bills History
          </Typography>
          {onNewBillClick && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={handleNewBillClick}
              size="small"
            >
              New Bill
            </Button>
          )}
        </Box>
        <Box>
          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            onClick={() => setShowFilters(!showFilters)}
            sx={{ mr: 1 }}
          >
            {showFilters ? 'Hide Filters' : 'Filters'}
          </Button>
        </Box>
      </Box>

      <Paper sx={{ width: '100%', mb: 2, overflow: 'hidden' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <TextField
            fullWidth
            placeholder="Search by customer name, bill #, phone, etc."
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {showFilters && (
          <Box
            sx={{
              p: 2,
              borderBottom: '1px solid',
              borderColor: 'divider',
              bgcolor: 'action.hover',
            }}
          >
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Start Date"
                    value={filters.startDate}
                    onChange={(date) => handleFilterChange('startDate', date)}
                    enableAccessibleFieldDOMStructure={false}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: 'small',
                        variant: 'outlined',
                      },
                    }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="End Date"
                    value={filters.endDate}
                    onChange={(date) => handleFilterChange('endDate', date)}
                    enableAccessibleFieldDOMStructure={false}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: 'small',
                        variant: 'outlined',
                      },
                    }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Payment Method</InputLabel>
                  <Select
                    value={filters.paymentMethod}
                    onChange={(e) =>
                      handleFilterChange('paymentMethod', e.target.value)
                    }
                    label="Payment Method"
                  >
                    <MenuItem value="">All Methods</MenuItem>
                    <MenuItem value="cash">Cash</MenuItem>
                    <MenuItem value="card">Card</MenuItem>
                    <MenuItem value="online">Online</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  onClick={clearFilters}
                  color="error"
                  fullWidth
                  size="large"
                  sx={{ height: '40px' }}
                >
                  Clear Filters
                </Button>
              </Grid>
            </Grid>
          </Box>
        )}

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell>
                  <strong>Bill #</strong>
                </TableCell>
                <TableCell>
                  <strong>Date & Time</strong>
                </TableCell>
                <TableCell>
                  <strong>Customer</strong>
                </TableCell>
                <TableCell align="right">
                  <strong>Items</strong>
                </TableCell>
                <TableCell align="right">
                  <strong>Total</strong>
                </TableCell>
                <TableCell>
                  <strong>Payment</strong>
                </TableCell>
                <TableCell align="center">
                  <strong>Actions</strong>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && bills.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={24} />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 1 }}
                    >
                      Loading bills...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                    <Alert severity="error">{error}</Alert>
                    <Button
                      variant="outlined"
                      onClick={fetchBillsList}
                      sx={{ mt: 1 }}
                    >
                      Retry
                    </Button>
                  </TableCell>
                </TableRow>
              ) : bills.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography
                      variant="body1"
                      color="text.secondary"
                      gutterBottom
                    >
                      No bills found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Try adjusting your search or filter criteria
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                bills.map((bill) => (
                  <TableRow
                    key={bill._id}
                    hover
                    onClick={() => handleRowClick(bill)}
                    sx={{
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: 'action.hover',
                      },
                    }}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        #{bill.billNumber}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {format(new Date(bill.createdAt), 'dd MMM yyyy')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {format(new Date(bill.createdAt), 'hh:mm a')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {bill.customerName || 'Walk-in Customer'}
                        </Typography>
                        {bill.patientName && (
                          <Typography variant="caption" color="text.secondary">
                            Patient: {bill.patientName}
                          </Typography>
                        )}
                        {bill.doctorName && (
                          <Typography
                            variant="caption"
                            display="block"
                            color="text.secondary"
                          >
                            Dr. {bill.doctorName}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        {bill.items?.length || 0}{' '}
                        {bill.items?.length === 1 ? 'item' : 'items'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium">
                        {formatCurrency(bill.totalAmount || 0)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          bill.paymentMethod
                            ? bill.paymentMethod.toUpperCase()
                            : 'N/A'
                        }
                        size="small"
                        color={getPaymentMethodColor(bill.paymentMethod)}
                        variant="outlined"
                        sx={{
                          minWidth: 80,
                          textTransform: 'uppercase',
                          fontWeight: 'medium',
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Preview Bill">
                        <IconButton
                          size="small"
                          onClick={(e) => handlePreviewBill(e, bill)}
                          color="secondary"
                          sx={{
                            mr: 1,
                            '&:hover': {
                              backgroundColor: 'secondary.light',
                              color: 'secondary.contrastText',
                            },
                          }}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Print Bill">
                        <IconButton
                          size="small"
                          onClick={(e) => handlePrintBill(e, bill)}
                          color="primary"
                          sx={{
                            '&:hover': {
                              backgroundColor: 'primary.light',
                              color: 'primary.contrastText',
                            },
                          }}
                        >
                          <PrintIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: 1,
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            Showing {bills.length > 0 ? page * rowsPerPage + 1 : 0} to{' '}
            {Math.min((page + 1) * rowsPerPage, total)} of {total} entries
          </Typography>

          <TablePagination
            rowsPerPageOptions={[10, 25, 50, 100]}
            component="div"
            count={total || 0}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              '& .MuiTablePagination-toolbar': {
                padding: 0,
                minHeight: 'auto',
              },
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                margin: 0,
              },
            }}
          />
        </Box>
      </Paper>

      {/* Bill Preview Dialog */}
      <Dialog
        open={previewDialogOpen}
        onClose={handlePreviewDialogClose}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Bill Preview</DialogTitle>
        <DialogContent>
          {selectedBill ? (
            <BillPrint bill={selectedBill} open={true} onClose={handlePreviewDialogClose} />
          ) : (
            <Typography variant="body2" color="text.secondary">
              Loading bill preview...
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handlePreviewDialogClose}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Print Dialog */}
      <Dialog
        open={printDialogOpen}
        onClose={handlePrintDialogClose}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Print Bill</DialogTitle>
        <DialogContent>
          {selectedBill ? (
            <BillPrint bill={selectedBill} open={true} onClose={handlePrintDialogClose} />
          ) : (
            <Typography variant="body2" color="text.secondary">
              Loading bill details...
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handlePrintDialogClose}>Close</Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<PrintIcon />}
            onClick={() => {
              // Forward print to BillPrint's print handler if needed
              window.print();
            }}
          >
            Print
          </Button>
        </DialogActions>
      </Dialog>

      {!loading && bills.length === 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 8,
            bgcolor: 'background.paper',
            borderRadius: 1,
            border: '1px dashed',
            borderColor: 'divider',
            mt: 2,
          }}
        >
          <ReceiptIcon
            sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }}
          />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Bills Found
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            align="center"
            sx={{ maxWidth: 400, mb: 3 }}
          >
            {searchTerm ||
            filters.paymentMethod ||
            filters.startDate ||
            filters.endDate
              ? 'Try adjusting your search or filter criteria.'
              : 'Create your first bill to get started.'}
          </Typography>
          {!searchTerm &&
            !filters.paymentMethod &&
            !filters.startDate &&
            !filters.endDate && (
              <Button
                variant="contained"
                onClick={onNewBillClick}
                startIcon={<AddIcon />}
              >
                Create New Bill
              </Button>
            )}
        </Box>
      )}
    </Box>
  );
};

export default BillsList;