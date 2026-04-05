# Quick SMS Setup - 5 Minute Guide

## 🚀 Fast Track Setup

### Step 1: Get API Key (2 mins)
1. Login: https://account.africastalking.com
2. Settings → API Key → Generate/Copy
3. Save it: `atsk_abc123...`

### Step 2: Create `.env` File (1 min)
Create file: `c:\Users\RUGANZU\secondary_project\.env`

```env
REACT_APP_SMS_ENABLED=true
REACT_APP_SMS_PROVIDER=africastalking
REACT_APP_AFRICASTALKING_API_KEY=paste_your_key_here
REACT_APP_AFRICASTALKING_USERNAME=sandbox
REACT_APP_SMS_SENDER_ID=UMUSARE
```

### Step 3: Update Code (1 min)
Open: `src\utils\smsService.js`

Replace `sendSMS` function with code from `AFRICASTALKING_SETUP.md` (Step 5.2)

### Step 4: Restart Server (30 secs)
```bash
# Stop server: Ctrl+C
# Start again:
npm start
```

### Step 5: Test (30 secs)
1. Dashboard → Sandbox → SMS → Add Test Phone
2. Enter your number: `+250788123456`
3. Verify with code
4. Assign driver to test ride
5. Check your phone! 📱

## ✅ Done!

SMS now working! Check `AFRICASTALKING_SETUP.md` for detailed guide.

## 🆘 Quick Troubleshooting

**SMS not sending?**
- Check `.env` file exists
- Verify API key is correct
- Restart server
- Check console for errors

**Phone not receiving?**
- Register phone in Sandbox
- Use format: `+250788123456`
- Check phone number is verified

## 📞 Need Help?
See full guide: `AFRICASTALKING_SETUP.md`
