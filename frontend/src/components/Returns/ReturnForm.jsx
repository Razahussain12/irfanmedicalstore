import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Autocomplete,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBills } from '../../store/slices/billSlice';
import { createReturn } from '../../store/slices/returnSlice';

const ReturnForm = ({ open, onClose, returnData = null, onSuccess }) => {
  const dispatch = useDispatch();
  const { bills } = useSelector((state) => state.bills);
  const { loading: returnLoading } = useSelector((state) => state.returns);

  const [formData, setFormData] = useState({
    billId: '',
    customerName: '',
    customerPhone: '',
    reason: '',
    notes: '',
    items: [],
  });

  const [selectedBill, setSelectedBill] = useState(null);
  const [errors, setErrors] = useState({});

  const reasonOptions = [
    'Expired medicine',
    'Wrong medicine',
    'Damaged packaging',
    'Side effects',
    'Doctor changed prescription',
    'Customer changed mind',
    'Quality issues',
    'Others',
  ];

  useEffect(() => {
    if (open) {
      dispatch(fetchBills({ limit: 1000 }));
    }
  }, [open, dispatch]);

  const resetForm = () => {
    setFormData({
      billId: '',
      customerName: '',
      customerPhone: '',
      reason: '',
      notes: '',
      items: [],
    });
    setSelectedBill(null);
    setErrors({});
  };

  useEffect(() => {
    if (returnData) {
      setFormData(returnData);
      const bill = bills.find((b) => b._id === returnData.billId);
      setSelectedBill(bill);
    } else {
      resetForm();
    }
  }, [returnData, bills]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  const handleBillSelect = (event, newValue) => {
    setSelectedBill(newValue);
    if (newValue) {
      setFormData((prev) => ({
        ...prev,
        billId: newValue._id,
        customerName: newValue.customerName,
        customerPhone: newValue.customerPhone,
        items: newValue.items.map((item) => {
          let medicineId = null;

          if (typeof item.medicine === 'string') {
            medicineId = item.medicine;
          } else if (item.medicine && item.medicine._id) {
            medicineId = item.medicine._id;
          } else if (item.medicine && typeof item.medicine === 'object') {
            medicineId = item.medicine.toString();
          }

          const finalMedicineId = medicineId || item._id;

          return {
            medicineId: finalMedicineId,
            medicineName: item.medicine?.name || item.medicineName,
            originalQuantity: item.quantity,
            returnQuantity: 0,
            unitPrice: item.unitPrice,
            total: 0,
            billItemId: item._id,
          };
        }),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        billId: '',
        customerName: '',
        customerPhone: '',
        items: [],
      }));
    }
  };

  const handleItemQuantityChange = (index, quantity) => {
    const newItems = [...formData.items];
    const item = newItems[index];
    const returnQty = Math.min(
      Math.max(0, parseInt(quantity) || 0),
      item.originalQuantity
    );

    newItems[index] = {
      ...item,
      returnQuantity: returnQty,
      total: returnQty * item.unitPrice,
    };

    setFormData((prev) => ({
      ...prev,
      items: newItems,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.billId) newErrors.billId = 'Bill selection is required';
    if (!formData.reason) newErrors.reason = 'Return reason is required';

    const hasReturnItems = formData.items.some((item) => item.returnQuantity > 0);
    if (!hasReturnItems)
      newErrors.items = 'At least one item must have a return quantity';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const mapReasonToBackend = (reason) => {
    const reasonMap = {
      'Expired medicine': 'expired',
      'Wrong medicine': 'wrong_medicine',
      'Damaged packaging': 'damaged',
      'Side effects': 'other',
      'Doctor changed prescription': 'other',
      'Customer changed mind': 'customer_request',
      'Quality issues': 'damaged',
      Others: 'other',
    };
    return reasonMap[reason] || 'other';
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const returnItems = formData.items.filter((item) => item.returnQuantity > 0);

      const mappedReturnData = {
        originalBill: formData.billId,
        customerName: formData.customerName,
        items: returnItems
          .map((item) => {
            const originalBillItem = selectedBill.items.find(
              (billItem) =>
                (billItem.medicine?._id || billItem.medicine) === item.medicineId
            );

            if (!item.medicineId) {
              return null;
            }

            return {
              medicine: item.medicineId,
              medicineName: item.medicineName,
              quantity: item.returnQuantity,
              unitType: originalBillItem?.unitType || 'tablet',
              reason: mapReasonToBackend(formData.reason),
            };
          })
          .filter((item) => item !== null),
        refundMethod: 'cash',
        notes: formData.notes,
      };

      await dispatch(createReturn(mappedReturnData)).unwrap();

      onSuccess?.();
      onClose();
      resetForm();
    } catch (error) {
      if (error.errors && Array.isArray(error.errors)) {
        const errorMessages = error.errors
          .map((err) => `${err.path}: ${err.msg}`)
          .join(', ');
        setErrors({ submit: errorMessages });
      } else {
        setErrors({ submit: error.message || 'Failed to create return' });
      }
    }
  };

  const totalReturnAmount = formData.items.reduce(
    (sum, item) => sum + item.total,
    0
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>{returnData ? 'Edit Return' : 'Create New Return'}</DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Autocomplete
              options={bills || []}
              getOptionLabel={(option) =>
                `${option.billNumber} - ${option.customerName} (${new Date(
                  option.createdAt
                ).toLocaleDateString()})`
              }
              value={selectedBill}
              onChange={handleBillSelect}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Bill"
                  error={!!errors.billId}
                  helperText={errors.billId}
                  size="small"
                />
              )}
              disabled={!!returnData}
            />
          </Grid>

          {selectedBill && (
            <>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Customer Name"
                  value={formData.customerName}
                  disabled
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Customer Phone"
                  value={formData.customerPhone}
                  disabled
                  size="small"
                />
              </Grid>
            </>
          )}

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth error={!!errors.reason}>
              <InputLabel>Return Reason</InputLabel>
              <Select
                value={formData.reason}
                onChange={(e) => handleInputChange('reason', e.target.value)}
                label="Return Reason"
                size="small"
              >
                {reasonOptions.map((reason) => (
                  <MenuItem key={reason} value={reason}>
                    {reason}
                  </MenuItem>
                ))}
              </Select>
              {errors.reason && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, ml: 1.5 }}
                >
                  {errors.reason}
                </Typography>
              )}
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Additional Notes"
              multiline
              rows={2}
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              size="small"
            />
          </Grid>

          {formData.items.length > 0 && (
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Return Items
              </Typography>
              {errors.items && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {errors.items}
                </Alert>
              )}
              {errors.submit && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {errors.submit}
                </Alert>
              )}
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Medicine</TableCell>
                      <TableCell align="right">Original Qty</TableCell>
                      <TableCell align="right">Return Qty</TableCell>
                      <TableCell align="right">Unit Price</TableCell>
                      <TableCell align="right">Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {formData.items.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {item.medicineName}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {item.originalQuantity}
                        </TableCell>
                        <TableCell align="right">
                          <TextField
                            type="number"
                            size="small"
                            value={item.returnQuantity}
                            onChange={(e) =>
                              handleItemQuantityChange(index, e.target.value)
                            }
                            inputProps={{ min: 0, max: item.originalQuantity }}
                            sx={{ width: 80 }}
                          />
                        </TableCell>
                        <TableCell align="right">PKR {item.unitPrice}</TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="medium">
                            PKR {item.total.toLocaleString()}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography variant="h6" align="right">
                          Total Return Amount:
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="h6" color="primary">
                          PKR {totalReturnAmount.toLocaleString()}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!selectedBill || returnLoading}
        >
          {returnLoading
            ? 'Creating...'
            : returnData
            ? 'Update Return'
            : 'Create Return'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReturnForm;