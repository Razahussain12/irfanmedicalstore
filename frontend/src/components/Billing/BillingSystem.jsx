import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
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
  Autocomplete,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tabs,
  Tab,
  AppBar,
  Toolbar,
  Tooltip,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete,
  Print,
  Receipt,
  Person,
  LocalHospital,
  Room,
  Search,
  Visibility as PreviewIcon,
} from '@mui/icons-material';
import { fetchMedicines } from '../../store/slices/medicineSlice';
import { createBill, fetchBills } from '../../store/slices/billSlice';
import { showSnackbar } from '../../store/slices/notificationSlice';
import { addPendingBill } from '../../store/slices/offlineSlice';
import BillPrint from './BillPrint';
import BillsList from './BillsList';

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`billing-tabpanel-${index}`}
      aria-labelledby={`billing-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function getUnitMultiplier(unitType, packing) {
  if (!packing || !packing.hierarchy || !packing.conversionFactors) return 1;
  const { hierarchy, conversionFactors } = packing;
  let multiplier = 1;
  const idx = hierarchy.findIndex(h => h.toLowerCase() === unitType.toLowerCase());
  if (idx === -1) return 1;
  for (let i = idx; i < hierarchy.length - 1; i++) {
    const level = hierarchy[i];
    multiplier *= conversionFactors[level] || 1;
  }
  return multiplier;
}

const BillingSystem = () => {
  const dispatch = useDispatch();
  const { medicines } = useSelector((state) => state.medicines);
  const { isOnline } = useSelector((state) => state.offline);
  const { currentBill } = useSelector((state) => state.bills);
  const [activeTab, setActiveTab] = useState(0);

  const [billItems, setBillItems] = useState([]);
  const [customerInfo, setCustomerInfo] = useState({
    customerName: '',
    customerPhone: '',
    doctorName: '',
    roomNumber: '',
    patientName: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [notes, setNotes] = useState('');
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [medicineSearch, setMedicineSearch] = useState('');
  const [amountReceived, setAmountReceived] = useState(0);
  const [changeAmount, setChangeAmount] = useState(0);

  // Bill preview logic
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [previewBill, setPreviewBill] = useState(null);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    if (newValue === 1) {
      dispatch(fetchBills({ page: 1, limit: 10 }));
    }
  };

  const handleNewBill = () => {
    setBillItems([]);
    setCustomerInfo({
      customerName: '',
      customerPhone: '',
      doctorName: '',
      roomNumber: '',
      patientName: '',
    });
    setPaymentMethod('cash');
    setDiscount(0);
    setTax(0);
    setNotes('');
    setAmountReceived(0);
    setChangeAmount(0);
    setActiveTab(0);
  };

  useEffect(() => {
    dispatch(fetchMedicines({ limit: 100 }));
  }, [dispatch]);

  const addBillItem = () => {
    setBillItems([
      ...billItems,
      {
        id: Date.now(),
        medicine: null,
        unitType: '',
        quantity: 1,
        unitPrice: 0,
        totalPrice: 0,
      },
    ]);
  };

  const calculateUnitPrice = useCallback((basePrice, unitType, packing) => {
    const multiplier = getUnitMultiplier(unitType, packing);
    return basePrice * multiplier;
  }, []);

  const getUnitOptions = (category, packing) => {
    if (!packing || !packing.hierarchy) return [];
    if (category === 'Syrup' || category === 'Drops') {
      return packing.hierarchy.filter(u => u !== 'ml').map(unit => ({
        value: unit.toLowerCase(),
        label: unit
      }));
    }
    return packing.hierarchy.map(unit => ({
      value: unit.toLowerCase(),
      label: unit
    }));
  };

  const getDefaultUnitType = useCallback((category, packing) => {
    if (!packing || !packing.hierarchy || !packing.baseUnit) return 'tablet';
    if (category === 'Syrup' || category === 'Drops') {
      return 'bottle';
    }
    return packing.baseUnit.toLowerCase();
  }, []);

  const updateBillItem = useCallback(
    (id, field, value) => {
      setBillItems((items) =>
        items.map((item) => {
          if (item.id === id) {
            const updatedItem = { ...item, [field]: value };
            if (field === 'medicine' && value) {
              if (!updatedItem.unitType) {
                updatedItem.unitType = getDefaultUnitType(value.medicineType, value.packing);
              }
              updatedItem.unitPrice =
                calculateUnitPrice(
                  value.sellingPrice,
                  updatedItem.unitType,
                  value.packing
                ) || 0;
              updatedItem.totalPrice =
                updatedItem.unitPrice * updatedItem.quantity;
            } else if (field === 'unitType' && item.medicine) {
              updatedItem.unitPrice =
                calculateUnitPrice(
                  item.medicine.sellingPrice,
                  value,
                  item.medicine.packing
                ) || 0;
              updatedItem.totalPrice =
                updatedItem.unitPrice * updatedItem.quantity;
            } else if (field === 'quantity') {
              updatedItem.totalPrice = updatedItem.unitPrice * value;
            }
            return updatedItem;
          }
          return item;
        })
      );
    },
    [calculateUnitPrice, getDefaultUnitType]
  );

  const removeBillItem = (id) => {
    setBillItems((items) => items.filter((item) => item.id !== id));
  };

  const calculateUnitsNeeded = (quantity, unitType, packing) => {
    const multiplier = getUnitMultiplier(unitType, packing);
    return quantity * multiplier;
  };

  const getTotalStock = (medicine) => {
    return medicine?.totalBaseStock || 0;
  };

  const validateStock = (item) => {
    if (!item.medicine) return false;
    const requiredUnits = calculateUnitsNeeded(
      item.quantity,
      item.unitType,
      item.medicine.packing
    );
    const totalStock = getTotalStock(item.medicine);
    return totalStock >= requiredUnits;
  };

  const getStockDisplayText = (medicine) => {
    if (!medicine) return '';
    const totalStock = getTotalStock(medicine);
    return `${totalStock} ${medicine.packing?.baseUnit || 'units'}`;
  };

  const subtotal = billItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const totalAmount = subtotal - discount + tax;

  useEffect(() => {
    const change = amountReceived - totalAmount;
    setChangeAmount(change >= 0 ? change : 0);
  }, [amountReceived, totalAmount]);

  const isPaymentSufficient = amountReceived >= totalAmount;

  const handleCreateBill = async () => {
    if (billItems.length === 0) {
      dispatch(
        showSnackbar({ message: 'Please add at least one item', variant: 'error' })
      );
      return;
    }

    const invalidItems = billItems.filter(
      (item) => !item.medicine || item.quantity <= 0
    );
    if (invalidItems.length > 0) {
      dispatch(
        showSnackbar({ message: 'Please complete all item details', variant: 'error' })
      );
      return;
    }

    const outOfStockItems = billItems.filter((item) => !validateStock(item));
    if (outOfStockItems.length > 0) {
      dispatch(
        showSnackbar({ message: 'Some items are out of stock', variant: 'error' })
      );
      return;
    }

    const billData = {
      items: billItems.map((item) => ({
        medicine: item.medicine._id,
        unitType: item.unitType,
        quantity: item.quantity,
      })),
      subtotal,
      discount,
      tax,
      totalAmount,
      paymentMethod,
      ...customerInfo,
      notes,
    };

    try {
      if (isOnline) {
        await dispatch(createBill(billData)).unwrap();
        dispatch(
          showSnackbar({ message: 'Bill created successfully', variant: 'success' })
        );
      } else {
        dispatch(addPendingBill(billData));
        dispatch(
          showSnackbar({
            message: 'Bill saved offline. Will sync when online.',
            variant: 'info',
          })
        );
      }

      setPrintDialogOpen(true);
      setBillItems([]);
      setCustomerInfo({
        customerName: '',
        customerPhone: '',
        doctorName: '',
        roomNumber: '',
        patientName: '',
      });
      setPaymentMethod('cash');
      setDiscount(0);
      setTax(0);
      setNotes('');
      setAmountReceived(0);
      setChangeAmount(0);
    } catch (error) {
      dispatch(
        showSnackbar({
          message: error.message || 'Failed to create bill',
          variant: 'error',
        })
      );
    }
  };

  // Show Bill preview dialog (for after bill creation)
  const handleShowPreview = () => {
    setPreviewDialogOpen(true);
    setPreviewBill(currentBill);
  };

  const handleClosePreview = () => {
    setPreviewDialogOpen(false);
    setPreviewBill(null);
  };

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100vh',
        height: 'auto',
        overflow: 'visible',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
      }}
    >
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Billing System
          </Typography>
          <Button
            color="inherit"
            startIcon={<AddIcon />}
            onClick={handleNewBill}
            sx={{ mr: 2 }}
          >
            New Bill
          </Button>
        </Toolbar>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
          aria-label="billing system tabs"
        >
          <Tab label="New Bill" />
          <Tab label="Bills History" />
        </Tabs>
      </AppBar>

      {!isOnline && (
        <Alert severity="warning" sx={{ mb: 0, borderRadius: 0 }}>
          You are offline. Bills will be saved locally and synced when connection is
          restored.
        </Alert>
      )}

      <TabPanel value={activeTab} index={0}>
        <Box sx={{ p: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Customer Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Customer Name"
                        value={customerInfo.customerName}
                        onChange={(e) =>
                          setCustomerInfo({
                            ...customerInfo,
                            customerName: e.target.value,
                          })
                        }
                        fullWidth
                        size="small"
                        InputProps={{
                          startAdornment: (
                            <Person sx={{ mr: 1, color: 'action.active' }} />
                          ),
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Phone Number"
                        value={customerInfo.customerPhone}
                        onChange={(e) =>
                          setCustomerInfo({
                            ...customerInfo,
                            customerPhone: e.target.value,
                          })
                        }
                        fullWidth
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Patient Name"
                        value={customerInfo.patientName}
                        onChange={(e) =>
                          setCustomerInfo({
                            ...customerInfo,
                            patientName: e.target.value,
                          })
                        }
                        fullWidth
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Doctor Name"
                        value={customerInfo.doctorName}
                        onChange={(e) =>
                          setCustomerInfo({
                            ...customerInfo,
                            doctorName: e.target.value,
                          })
                        }
                        fullWidth
                        size="small"
                        InputProps={{
                          startAdornment: (
                            <LocalHospital sx={{ mr: 1, color: 'action.active' }} />
                          ),
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Room Number"
                        value={customerInfo.roomNumber}
                        onChange={(e) =>
                          setCustomerInfo({
                            ...customerInfo,
                            roomNumber: e.target.value,
                          })
                        }
                        fullWidth
                        size="small"
                        InputProps={{
                          startAdornment: (
                            <Room sx={{ mr: 1, color: 'action.active' }} />
                          ),
                        }}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 2,
                    }}
                  >
                    <Typography variant="h6">Bill Items</Typography>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                      <TextField
                        placeholder="Search medicines..."
                        value={medicineSearch}
                        onChange={(e) => setMedicineSearch(e.target.value)}
                        size="small"
                        sx={{ minWidth: 200 }}
                        InputProps={{
                          startAdornment: (
                            <Search sx={{ mr: 1, color: 'action.active' }} />
                          ),
                        }}
                      />
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={addBillItem}
                        size="small"
                      >
                        Add Item
                      </Button>
                    </Box>
                  </Box>

                  <TableContainer
                    component={Paper}
                    sx={{ mt: 3, maxHeight: 'none', overflow: 'visible' }}
                  >
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ width: '40%' }}>Medicine</TableCell>
                          <TableCell sx={{ width: '12%' }}>Unit Type</TableCell>
                          <TableCell sx={{ width: '12%' }}>Quantity</TableCell>
                          <TableCell sx={{ width: '12%' }}>Unit Price</TableCell>
                          <TableCell sx={{ width: '12%' }}>Total</TableCell>
                          <TableCell sx={{ width: '8%' }}>Stock</TableCell>
                          <TableCell sx={{ width: '4%' }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {billItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <Autocomplete
                                options={medicines.filter(
                                  (med) =>
                                    medicineSearch === '' ||
                                    med.name
                                      .toLowerCase()
                                      .includes(medicineSearch.toLowerCase()) ||
                                    med.manufacturer
                                      .toLowerCase()
                                      .includes(medicineSearch.toLowerCase())
                                )}
                                getOptionLabel={(option) =>
                                  `${option.name} - ${option.manufacturer}`
                                }
                                value={item.medicine}
                                onChange={(e, value) =>
                                  updateBillItem(item.id, 'medicine', value)
                                }
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    label="Medicine"
                                    size="small"
                                    fullWidth
                                    placeholder="Select medicine..."
                                  />
                                )}
                                renderOption={(props, option) => {
                                  const { key, ...otherProps } = props;
                                  return (
                                    <Box
                                      component="li"
                                      key={key}
                                      {...otherProps}
                                      sx={{
                                        flexDirection: 'column',
                                        alignItems: 'flex-start',
                                        py: 1,
                                      }}
                                    >
                                      <Typography
                                        variant="body2"
                                        sx={{ fontWeight: 'bold' }}
                                      >
                                        {option.name}
                                      </Typography>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {option.manufacturer} | Stock:{' '}
                                        {getStockDisplayText(option)}
                                      </Typography>
                                      <Typography variant="caption" color="primary">
                                        PKR {option.sellingPrice} per{' '}
                                        {option.packing?.baseUnit || getDefaultUnitType(option.medicineType, option.packing)}
                                      </Typography>
                                    </Box>
                                  );
                                }}
                                ListboxProps={{
                                  style: {
                                    maxHeight: '300px',
                                    overflow: 'auto',
                                  },
                                }}
                                PaperComponent={({ children, ...other }) => (
                                  <Paper
                                    {...other}
                                    style={{ maxHeight: '300px', overflow: 'auto' }}
                                  >
                                    {children}
                                  </Paper>
                                )}
                              />
                            </TableCell>
                            <TableCell>
                              <FormControl fullWidth size="small">
                                <InputLabel>Unit</InputLabel>
                                <Select
                                  value={item.unitType}
                                  onChange={(e) =>
                                    updateBillItem(item.id, 'unitType', e.target.value)
                                  }
                                  label="Unit"
                                  disabled={!item.medicine}
                                >
                                  {item.medicine &&
                                    getUnitOptions(item.medicine.medicineType, item.medicine.packing).map(
                                      (option) => (
                                        <MenuItem
                                          key={option.value}
                                          value={option.value}
                                        >
                                          {option.label}
                                        </MenuItem>
                                      )
                                    )}
                                </Select>
                              </FormControl>
                            </TableCell>
                            <TableCell>
                              <TextField
                                label="Quantity"
                                type="number"
                                value={item.quantity}
                                onChange={(e) =>
                                  updateBillItem(
                                    item.id,
                                    'quantity',
                                    parseInt(e.target.value) || 0
                                  )
                                }
                                size="small"
                                fullWidth
                              />
                            </TableCell>
                            <TableCell>PKR {item.unitPrice.toFixed(2)}</TableCell>
                            <TableCell>PKR {item.totalPrice.toFixed(2)}</TableCell>
                            <TableCell>
                              {item.medicine && (
                                <Chip
                                  label={getStockDisplayText(item.medicine)}
                                  color={validateStock(item) ? 'success' : 'error'}
                                  size="small"
                                />
                              )}
                            </TableCell>
                            <TableCell>
                              <IconButton
                                color="error"
                                onClick={() => removeBillItem(item.id)}
                                size="small"
                              >
                                <Delete />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} lg={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Bill Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography>Subtotal:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography align="right">
                        PKR {subtotal.toFixed(2)}
                      </Typography>
                    </Grid>

                    <Grid item xs={6}>
                      <Typography>Discount:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        type="number"
                        value={discount}
                        onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                        size="small"
                        fullWidth
                        label="Discount"
                      />
                    </Grid>

                    <Grid item xs={6}>
                      <Typography>Tax:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        type="number"
                        value={tax}
                        onChange={(e) => setTax(parseFloat(e.target.value) || 0)}
                        size="small"
                        fullWidth
                        label="Tax"
                      />
                    </Grid>

                    <Grid item xs={6}>
                      <Typography>Amount Received:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        type="number"
                        value={amountReceived}
                        onChange={(e) => setAmountReceived(parseFloat(e.target.value) || 0)}
                        size="small"
                        fullWidth
                        label="Amount Received"
                      />
                    </Grid>

                    <Grid item xs={6}>
                      <Typography>Change:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography align="right">
                        PKR {changeAmount.toFixed(2)}
                      </Typography>
                    </Grid>

                    <Grid item xs={6}>
                      <Typography>Payment Method:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Payment Method</InputLabel>
                        <Select
                          value={paymentMethod}
                          label="Payment Method"
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                          <MenuItem value="cash">Cash</MenuItem>
                          <MenuItem value="card">Card</MenuItem>
                          <MenuItem value="online">Online</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        label="Notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        fullWidth
                        multiline
                        size="small"
                        rows={2}
                      />
                    </Grid>

                    <Grid item xs={6}>
                      <Typography variant="h6">Total:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="h6" align="right">
                        PKR {totalAmount.toFixed(2)}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} sx={{ mt: 2 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        onClick={handleCreateBill}
                        disabled={billItems.length === 0}
                        startIcon={<Receipt />}
                        sx={{
                          bgcolor: !isPaymentSufficient
                            ? 'error.main'
                            : 'primary.main',
                          '&:hover': {
                            bgcolor: !isPaymentSufficient
                              ? 'error.dark'
                              : 'primary.dark',
                          },
                        }}
                      >
                        {!isPaymentSufficient && amountReceived > 0
                          ? 'Insufficient Payment'
                          : 'Create Bill'}
                      </Button>
                    </Grid>
                    <Grid item xs={12}>
                      <Divider sx={{ my: 2 }} />
                      <Button
                        variant="outlined"
                        fullWidth
                        startIcon={<PreviewIcon />}
                        disabled={!currentBill}
                        onClick={handleShowPreview}
                      >
                        Preview Last Bill
                      </Button>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <Box sx={{ p: 3 }}>
          <BillsList onNewBillClick={() => setActiveTab(0)} />
        </Box>
      </TabPanel>

      {/* Print Bill Dialog */}
      <Dialog
        open={printDialogOpen}
        onClose={() => setPrintDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Bill Created Successfully</DialogTitle>
        <DialogContent>
          {currentBill ? (
            <BillPrint bill={currentBill} open={true} onClose={() => setPrintDialogOpen(false)} />
          ) : (
            <Typography variant="body2" color="text.secondary">
              Loading bill details...
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPrintDialogOpen(false)}>Close</Button>
          <Button
            variant="contained"
            startIcon={<Print />}
            onClick={() => window.print()}
          >
            Print Bill
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bill Preview Dialog */}
      <Dialog
        open={previewDialogOpen}
        onClose={handleClosePreview}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Bill Preview</DialogTitle>
        <DialogContent>
          {previewBill ? (
            <BillPrint bill={previewBill} open={true} onClose={handleClosePreview} />
          ) : (
            <Typography variant="body2" color="text.secondary">
              Loading bill preview...
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePreview}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BillingSystem;