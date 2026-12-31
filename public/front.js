function showLoginError(message) {
  var box = document.getElementById('loginError');
  if (!box) return;
  box.textContent = message;
  box.style.display = message ? 'block' : 'none';
}

function validateLogin() {
  var username = document.getElementById('username').value.trim();
  var password = document.getElementById('password').value;

  if (!username || !password) {
    showLoginError('用户名和密码不能为空');
    return false;
  }
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    showLoginError('用户名只能为 3-20 位字母、数字或下划线');
    return false;
  }
  if (password.length < 6) {
    showLoginError('密码至少需要 6 位');
    return false;
  }

  showLoginError('');
  return true;
}

function validateBook() {
  var isbn = document.getElementById('isbn').value.trim();
  var title = document.getElementById('title').value.trim();
  var publisher = document.getElementById('publisher').value.trim();
  var priceText = document.getElementById('price').value;
  var price = Number(priceText);

  if (!isbn || !title || !publisher || priceText === '') {
    alert('ISBN、书名、出版社和价格不能为空');
    return false;
  }
  if (!/^(?:\d{10}|\d{13})$/.test(isbn)) {
    alert('ISBN 必须是 10 位或 13 位数字');
    return false;
  }
  if (Number.isNaN(price) || price < 0) {
    alert('价格必须是不小于 0 的数字');
    return false;
  }
  return true;
}

function batchDelete() {
  var checked = document.querySelectorAll('input[name="ids"]:checked');
  if (checked.length === 0) {
    alert('请先勾选要删除的书籍');
    return;
  }
  if (confirm('确定批量删除选中的 ' + checked.length + ' 本书吗？')) {
    document.getElementById('batchForm').submit();
  }
}
