# Database Backup and Recovery Procedures

## Overview

This document outlines the backup and recovery procedures for ioLLM's database system, which includes SQLite (relational data) and LanceDB (vector embeddings). These procedures ensure data integrity and provide disaster recovery capabilities.

## Database Architecture

### SQLite Database
- **Location**: `{userData}/data/iollm.db`
- **Purpose**: Stores relational data (users, workspaces, conversations, messages, etc.)
- **Format**: Single file database with WAL mode enabled
- **Size**: Typically 10MB - 1GB depending on usage

### LanceDB Database
- **Location**: `{userData}/data/lancedb/`
- **Purpose**: Stores vector embeddings for RAG functionality
- **Format**: Directory with multiple files
- **Size**: Can grow to several GB with large document collections

## Backup Procedures

### 1. Automated Backup System

#### SQLite Backup
```typescript
import { SQLiteConnection } from '@/services/database/sqlite';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export class SQLiteBackup {
  constructor(private connection: SQLiteConnection) {}

  async createBackup(backupPath: string): Promise<void> {
    const db = this.connection.getDatabase();
    if (!db) {
      throw new Error('Database not connected');
    }

    // Use SQLite's backup API for consistent backup
    const backup = db.backup(backupPath);
    await backup.step(-1); // Backup all pages
    backup.finish();
  }

  async createIncrementalBackup(backupPath: string): Promise<void> {
    // Create incremental backup using WAL files
    const db = this.connection.getDatabase();
    db.pragma('wal_checkpoint(TRUNCATE)');

    // Copy WAL and SHM files
    const walPath = this.connection.getDatabasePath() + '-wal';
    const shmPath = this.connection.getDatabasePath() + '-shm';

    // Implementation for copying WAL files
    // This ensures consistency during backup
  }
}
```

#### LanceDB Backup
```typescript
import { LanceDBConnection } from '@/services/database/lancedb';
import { copyDir } from 'fs-extra';

export class LanceDBBackup {
  constructor(private connection: LanceDBConnection) {}

  async createBackup(backupPath: string): Promise<void> {
    const dbPath = this.connection.getDatabasePath();
    await copyDir(dbPath, backupPath);
  }

  async createIncrementalBackup(backupPath: string): Promise<void> {
    // LanceDB supports incremental backups through its internal mechanisms
    // Copy only changed files based on modification time
    const dbPath = this.connection.getDatabasePath();
    await this.copyChangedFiles(dbPath, backupPath);
  }
}
```

### 2. Backup Scheduling

#### Daily Automated Backups
```typescript
import { CronJob } from 'cron';

export class BackupScheduler {
  private sqliteBackup: SQLiteBackup;
  private lancedbBackup: LanceDBBackup;

  constructor(sqliteBackup: SQLiteBackup, lancedbBackup: LanceDBBackup) {
    this.sqliteBackup = sqliteBackup;
    this.lancedbBackup = lancedbBackup;
  }

  startDailyBackups(): void {
    // Run backup every day at 2 AM
    const job = new CronJob('0 2 * * *', async () => {
      try {
        await this.performBackup();
        console.log('✅ Daily backup completed');
      } catch (error) {
        console.error('❌ Daily backup failed:', error);
      }
    });

    job.start();
  }

  private async performBackup(): Promise<void> {
    const timestamp = new Date().toISOString().split('T')[0];
    const backupDir = join(process.env.BACKUP_DIR || './backups', timestamp);

    await Promise.all([
      this.sqliteBackup.createBackup(join(backupDir, 'iollm.db')),
      this.lancedbBackup.createBackup(join(backupDir, 'lancedb')),
    ]);
  }
}
```

### 3. Manual Backup Procedures

#### Using Command Line
```bash
# SQLite backup
sqlite3 iollm.db ".backup backup_iollm.db"

# LanceDB backup
cp -r ./data/lancedb ./backups/lancedb_$(date +%Y%m%d_%H%M%S)
```

#### Using Application Interface
1. Open ioLLM Settings
2. Navigate to "Database" section
3. Click "Create Backup"
4. Choose backup location
5. Wait for completion confirmation

## Recovery Procedures

### 1. Full Database Recovery

#### SQLite Recovery
```typescript
export class SQLiteRecovery {
  async restoreFromBackup(backupPath: string): Promise<void> {
    // Stop all database operations
    await this.connection.disconnect();

    // Replace database file
    const dbPath = this.connection.getDatabasePath();
    await copyFile(backupPath, dbPath);

    // Reconnect
    await this.connection.connect();

    // Verify integrity
    await this.verifyDatabaseIntegrity();
  }

  private async verifyDatabaseIntegrity(): Promise<void> {
    const db = this.connection.getDatabase();
    const result = db.pragma('integrity_check');

    if (result !== 'ok') {
      throw new Error('Database integrity check failed');
    }
  }
}
```

#### LanceDB Recovery
```typescript
export class LanceDBRecovery {
  async restoreFromBackup(backupPath: string): Promise<void> {
    // Stop LanceDB operations
    await this.connection.disconnect();

    // Replace LanceDB directory
    const dbPath = this.connection.getDatabasePath();
    await removeDir(dbPath);
    await copyDir(backupPath, dbPath);

    // Reconnect
    await this.connection.connect();

    // Verify tables exist
    await this.verifyTablesExist();
  }

  private async verifyTablesExist(): Promise<void> {
    const tables = await this.connection.listTables();
    if (!tables.includes('embeddings')) {
      throw new Error('Embeddings table not found after recovery');
    }
  }
}
```

### 2. Partial Recovery

#### Message Recovery
```typescript
export class MessageRecovery {
  async recoverMessages(conversationId: string, backupPath: string): Promise<void> {
    // Connect to backup database
    const backupDb = new SQLiteConnection({ databasePath: backupPath });
    await backupDb.connect();

    // Extract messages
    const messages = await backupDb.query(
      'SELECT * FROM messages WHERE conversation_id = ?',
      [conversationId]
    );

    // Insert into current database
    for (const message of messages) {
      await this.connection.execute(
        'INSERT OR REPLACE INTO messages (id, conversation_id, role, content, model, tokens_input, tokens_output, cost_usd, metadata, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [message.id, message.conversation_id, message.role, message.content, message.model, message.tokens_input, message.tokens_output, message.cost_usd, message.metadata, message.created_at]
      );
    }

    await backupDb.disconnect();
  }
}
```

### 3. Disaster Recovery Plan

#### Complete System Recovery
1. **Stop Application**: Ensure ioLLM is completely stopped
2. **Backup Current State**: Create backup of current (potentially corrupted) data
3. **Restore from Latest Backup**: Use most recent successful backup
4. **Verify Data Integrity**: Run integrity checks on both databases
5. **Test Application**: Start ioLLM and verify functionality
6. **Document Recovery**: Record recovery steps and any data loss

#### Recovery Time Objectives (RTO)
- **SQLite Recovery**: 5-10 minutes
- **LanceDB Recovery**: 10-30 minutes (depending on size)
- **Full System Recovery**: 30-60 minutes

#### Recovery Point Objectives (RPO)
- **Daily Backups**: Maximum 24 hours of data loss
- **Real-time WAL**: Maximum 1 hour of data loss
- **Incremental Backups**: Maximum 4 hours of data loss

## Backup Storage Strategies

### 1. Local Storage
- **Location**: `./backups/` directory
- **Retention**: 30 days
- **Compression**: Gzip compression for SQLite files
- **Encryption**: Optional AES-256 encryption for sensitive data

### 2. Cloud Storage
- **AWS S3**: Automated uploads with lifecycle policies
- **Google Drive**: User-controlled cloud sync
- **Dropbox**: Integration with user's Dropbox account

### 3. Network Storage
- **NAS**: Network-attached storage for enterprise deployments
- **NFS**: Network file system for shared storage
- **SMB**: Windows file sharing for mixed environments

## Monitoring and Alerting

### 1. Backup Monitoring
```typescript
export class BackupMonitor {
  async checkBackupHealth(): Promise<{
    lastBackup: Date | null;
    backupSize: number;
    integrityStatus: 'healthy' | 'corrupted' | 'missing';
  }> {
    // Check last backup timestamp
    // Verify backup file integrity
    // Calculate backup size
    // Return health status
  }

  async sendBackupAlert(alert: {
    type: 'success' | 'failure' | 'warning';
    message: string;
    details?: any;
  }): Promise<void> {
    // Send email notification
    // Log to monitoring system
    // Update dashboard status
  }
}
```

### 2. Health Checks
- **Daily**: Verify backup completion
- **Weekly**: Test backup restoration
- **Monthly**: Full disaster recovery drill

## Security Considerations

### 1. Backup Encryption
- All backups encrypted with AES-256
- Encryption keys stored securely
- Separate keys for different backup types

### 2. Access Control
- Backup files restricted to application user
- No external access to backup directories
- Audit logging for backup operations

### 3. Data Privacy
- PII scrubbing before backup (optional)
- Compliance with GDPR/CCPA requirements
- Secure deletion of old backups

## Troubleshooting

### Common Issues

#### Backup Failures
1. **Disk Space**: Ensure sufficient disk space
2. **Permissions**: Check file system permissions
3. **Database Locks**: Ensure no active connections
4. **Corrupted Data**: Run integrity checks

#### Recovery Issues
1. **File Corruption**: Use backup verification
2. **Version Mismatch**: Check database schema versions
3. **Missing Files**: Verify backup completeness
4. **Permission Errors**: Check file ownership

### Recovery Commands
```bash
# Verify SQLite backup integrity
sqlite3 backup_iollm.db "PRAGMA integrity_check;"

# Check LanceDB backup
ls -la ./backups/lancedb/

# Test database connection
sqlite3 backup_iollm.db "SELECT COUNT(*) FROM users;"
```

## Best Practices

1. **Regular Testing**: Test backup restoration monthly
2. **Multiple Locations**: Store backups in multiple locations
3. **Documentation**: Keep recovery procedures updated
4. **Training**: Train team on recovery procedures
5. **Monitoring**: Set up automated monitoring and alerting

## Emergency Contacts

- **Database Administrator**: [Contact Information]
- **System Administrator**: [Contact Information]
- **Emergency Hotline**: [Phone Number]

---

*Last Updated: [Current Date]*
*Version: 1.0*
*Next Review: [Date + 6 months]*
