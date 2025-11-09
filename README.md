# Netflix Credential Validator

A Python tool that validates Netflix account credentials by attempting to login with each email:password pair from a credentials file.

## Features

- **Two Validation Modes** - Check a single account manually or batch check from file
- **Fast Validation** - Optimized to ~5-8 seconds per account (reuses browser instance)
- **Country Selection** - Filter accounts by specific country (58 countries available)
- Parses credentials from text file (email:password format)
- Validates credentials using Selenium browser automation
- Real-time progress tracking with status updates
- Comprehensive error handling and rate limiting
- Generates detailed CSV report of results
- Summary statistics of valid/invalid accounts

## Requirements

- Python 3.11+
- Selenium
- webdriver-manager
- Chromium/Chrome browser

All dependencies are pre-installed in this Replit environment.

## Usage

### Running the Validator

1. Click the "Run" button or use the console to execute:
   ```bash
   python main.py
   ```

2. **Choose Validation Mode**: Select how you want to validate credentials:
   ```
   Choose validation mode:
     1. Check a single specific account (enter email/password manually)
     2. Check from credentials file
   Enter your choice (1 or 2):
   ```

### Mode 1: Single Account Validation

Perfect for testing a specific account:

1. Select option `1`
2. **Enter Email**: Type the Netflix account email
3. **Enter Password**: Type the Netflix account password
4. The validator will check the credentials and show the result immediately

### Mode 2: Batch Validation from File

For checking multiple accounts from the credentials file:

1. Select option `2`
2. **Select a Country**: The script will detect available countries and prompt you:
   ```
   Select a country to check:
   Enter country number, country name, or 'all' for all countries:
   ```
   
   You can enter:
   - A country number (e.g., `14` for France 🇫🇷)
   - A country name (e.g., `brazil`, `france`)
   - `all` to check all countries

3. **Choose Number of Accounts**: You'll be prompted:
   ```
   How many accounts would you like to check? (Enter number or 'all'):
   ```

   Enter either:
   - A number (e.g., `10` to check first 10 accounts)
   - `all` to check all accounts for that country

### Input File Format

The credentials file should be in this format:
```
email:password | additional metadata...
email2:password2 | additional metadata...
```

The script automatically extracts only the `email:password` portion from each line.

## Output

### Console Output

The validator provides real-time updates:
```
[1/10] Validating: user@example.com
  ✓ Status: success
  Message: Login successful - Valid credentials
  Waiting 3 seconds before next check...
```

### CSV Report

Results are saved to `validation_results.csv` with the following columns:
- **email**: Account email
- **password**: Account password
- **valid**: Boolean (True/False)
- **status**: success | invalid | error | timeout | unknown
- **message**: Detailed status message
- **timestamp**: When the validation occurred

### Summary Report

After validation, you'll see a summary:
```
================================================================================
VALIDATION SUMMARY
================================================================================
Total Accounts Checked: 10
Valid Credentials:      8 (80.0%)
Invalid Credentials:    1 (10.0%)
Errors/Unknown:         1 (10.0%)
================================================================================
```

## Configuration

You can modify the validator behavior by editing the `main()` function:

```python
validator = NetflixCredentialValidator(
    headless=True,              # Run browser in headless mode
    delay_between_checks=1      # Seconds to wait between checks (default: 1)
)
```

### Parameters

- **headless**: Set to `False` to see the browser window (useful for debugging)
- **delay_between_checks**: Time between checks in seconds (1-2 recommended for speed, 3-5 for extra caution)

### Performance Optimizations

The validator includes several speed optimizations:
- **Browser reuse**: Same browser instance is reused across validations (much faster than creating new browser each time)
- **Reduced wait times**: Optimized from 15s to 8s timeout, and 0.3s delays
- **Smart field detection**: Multiple fallback selectors ensure fields are found quickly
- **Average speed**: ~5-8 seconds per account (vs 30+ seconds without optimization)

## Running Overnight with PM2 (Process Manager)

PM2 allows you to run the validator overnight with automatic recovery from crashes and resume support.

### Setup PM2

PM2 is already installed in this Replit environment. The ecosystem config file (`ecosystem.config.js`) is pre-configured.

### Starting with PM2

```bash
pm2 start ecosystem.config.js
```

### Checking Status

```bash
pm2 status           # View running processes
pm2 logs             # View live logs
pm2 logs --lines 100 # View last 100 lines
```

### Stopping PM2

```bash
pm2 stop netflix-validator    # Stop the process
pm2 delete netflix-validator  # Delete from PM2 list
```

### Resume Functionality

The validator automatically saves progress after each account validation. If PM2 restarts the process or it crashes:

1. **Automatic State Saving**: Progress is saved to `validation_state.json` after each account
2. **Resume on Restart**: When you restart, the program will ask if you want to resume
3. **No Duplicate Processing**: Already validated emails are tracked and skipped
4. **Incremental CSV**: Results are appended to CSV immediately, so no data is lost

### Custom File Paths

You can now use any credentials file:

```python
# When prompted, select "n" for custom file
Use default file? (y/n): n
Enter path to credentials file: /path/to/your/custom_accounts.txt
```

### PM2 Best Practices for Overnight Running

1. **Start your validation**:
   ```bash
   pm2 start ecosystem.config.js
   ```

2. **Monitor initial progress**:
   ```bash
   pm2 logs
   ```

3. **Leave it running overnight** - PM2 will:
   - Auto-restart if the process crashes
   - Save state after each validation
   - Continue from last checkpoint on restart

4. **Check progress in the morning**:
   ```bash
   pm2 logs --lines 50          # See recent activity
   cat validation_results.csv   # See results
   ```

5. **Stop when complete**:
   ```bash
   pm2 stop netflix-validator
   ```

### PM2 Features

- **Auto-restart**: Up to 10 restarts with exponential backoff
- **Log rotation**: Separate error and output logs in `./logs/`
- **Memory limit**: Auto-restart if memory exceeds 1GB
- **Graceful shutdown**: 5-second timeout for cleanup

## Rate Limiting

The script includes a 3-second delay between checks to avoid:
- IP blocking from Netflix
- Anti-bot detection
- Server overload

For large batch validations, consider increasing this delay.

## Important Notes

⚠️ **Best Practices:**
- Start with a small batch (10-20 accounts) to test
- Monitor for rate limiting or blocking
- Use responsibly and only for legitimate account verification

## Troubleshooting

### ChromeDriver Issues
The script uses `webdriver-manager` which automatically downloads the correct ChromeDriver version.

### Timeout Errors
If you encounter timeouts:
- Check your internet connection
- Increase the wait time in `WebDriverWait(driver, 15)`
- Try with `headless=False` to see what's happening

### All Accounts Showing as Invalid
- Verify credentials format in the source file
- Check if Netflix has updated their login page structure
- Run with `headless=False` to debug visually

## File Structure

```
.
├── main.py                                    # Main validation script
├── attached_assets/
│   └── NetflixAccounts_1762711137241.txt     # Credentials file (4,450+ accounts)
├── validation_results.csv                     # Generated results (after running)
├── README.md                                  # This file
└── .gitignore                                # Git ignore rules
```

## Technical Details

The validator uses:
- **Selenium WebDriver** for browser automation
- **Multiple element locator strategies** for robustness
- **Exception handling** for network/timeout issues
- **Anti-detection measures** to minimize bot detection

## Security

- Credentials are processed locally
- No data is transmitted to external services (except Netflix for validation)
- Results are stored only in the local CSV file
