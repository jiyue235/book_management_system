-- ============================================================
-- BookSystem 数据库初始化脚本
-- 适用：SQL Server + SSMS
-- ============================================================

IF DB_ID(N'BookManageDB') IS NULL
    CREATE DATABASE BookManageDB;
GO

USE BookManageDB;
GO

-- 用户表
IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Users (
        UserId INT IDENTITY(1,1) PRIMARY KEY,
        Username NVARCHAR(50) NOT NULL UNIQUE,
        Password NVARCHAR(100) NOT NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME()
    );
END
GO

-- 书籍表：PublisherUserId 与 Users.UserId 是多对一关系
IF OBJECT_ID(N'dbo.Books', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Books (
        BookId INT IDENTITY(1,1) PRIMARY KEY,
        ISBN NVARCHAR(20) NOT NULL UNIQUE,
        Title NVARCHAR(100) NOT NULL,
        Publisher NVARCHAR(100) NOT NULL,
        Price DECIMAL(10,2) NOT NULL CHECK (Price >= 0),
        Description NVARCHAR(1000) NULL,
        PublisherUserId INT NOT NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT FK_Books_Users
            FOREIGN KEY (PublisherUserId) REFERENCES dbo.Users(UserId)
    );
END
GO

-- 登录人次统计表：服务器重启后不归零
IF OBJECT_ID(N'dbo.LoginStats', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.LoginStats (
        Id INT PRIMARY KEY,
        TotalCount INT NOT NULL DEFAULT 0
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.LoginStats WHERE Id = 1)
    INSERT INTO dbo.LoginStats(Id, TotalCount) VALUES(1, 0);
GO

-- 三天免登录令牌表
IF OBJECT_ID(N'dbo.RememberTokens', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.RememberTokens (
        Token CHAR(64) PRIMARY KEY,
        UserId INT NOT NULL,
        ExpiresAt DATETIME2 NOT NULL,
        CONSTRAINT FK_RememberTokens_Users
            FOREIGN KEY (UserId) REFERENCES dbo.Users(UserId) ON DELETE CASCADE
    );
END
GO

-- 管理员账号不在此脚本中写死，由应用首次启动时根据 .env 的
-- ADMIN_USERNAME / ADMIN_PASSWORD 自动创建，避免仓库中出现默认密码。
GO

-- 可选：初始化几条示例书籍（仅当管理员已存在时插入，避免外键失败）
IF NOT EXISTS (SELECT 1 FROM dbo.Books)
BEGIN
    DECLARE @adminId INT = (SELECT UserId FROM dbo.Users WHERE Username = N'admin');

    IF @adminId IS NOT NULL
    BEGIN
        INSERT INTO dbo.Books(ISBN, Title, Publisher, Price, Description, PublisherUserId)
        VALUES
        (N'9787111111111', N'Java Web 入门', N'人民邮电出版社', 59.80, N'Java Web 基础教材', @adminId),
        (N'9787111111112', N'数据库系统概论', N'高等教育出版社', 45.00, N'数据库基础课程教材', @adminId),
        (N'9787111111113', N'JavaScript 高级程序设计', N'人民邮电出版社', 99.00, N'前端开发经典书籍', @adminId);
    END
END
GO

SELECT * FROM dbo.Users;
SELECT * FROM dbo.Books;
SELECT * FROM dbo.LoginStats;
