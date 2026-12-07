/**
 * GespCppJudge — Zero-Dependency Browser & Node.js C++11 Subset Compiler,
 * AST Interpreter, and Multi-Testcase Grading Engine for CCF GESP Level 1–2.
 *
 * Exports:
 *   - window.GespCppJudge (Browser)
 *   - module.exports = GespCppJudge (Node.js / CommonJS)
 */
(function () {
  'use strict';

  // ============================================================================
  // 1. Error & Control-Flow Signal Classes
  // ============================================================================

  function CompileError(line, message) {
    this.name = 'CompileError';
    this.line = line || 1;
    this.message = message;
  }

  function RuntimeError(line, message) {
    this.name = 'RuntimeError';
    this.line = line || null;
    this.message = message;
  }

  function TLEError(line, message) {
    this.name = 'TLEError';
    this.line = line || null;
    this.message = message || '运行步数超过上限，可能出现了死循环，请检查循环条件里的变量有没有变化';
  }

  function ReturnSignal(value) {
    this.kind = 'return';
    this.value = value;
  }

  function BreakSignal() {
    this.kind = 'break';
  }

  function ContinueSignal() {
    this.kind = 'continue';
  }

  function ExitSignal(code) {
    this.kind = 'exit';
    this.code = code;
  }

  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  // ============================================================================
  // 2. Pre-Scanner (Chinese Punctuation & Comments) + Preprocessor + Lexer
  // ============================================================================

  var CN_PUNCT_MAP = {
    '\uFF1B': '中文分号“；”，请改为英文分号 ;',
    '\uFF08': '中文左括号“（”，请改为英文左括号 (',
    '\uFF09': '中文右括号“）”，请改为英文右括号 )',
    '\uFF0C': '中文逗号“，”，请改为英文逗号 ,',
    '\u201C': '中文左双引号“\u201C”，请改为英文双引号 "',
    '\u201D': '中文右双引号“\u201D”，请改为英文双引号 "',
    '\u2018': '中文左单引号“\u2018”，请改为英文单引号 \'',
    '\u2019': '中文右单引号“\u2019”，请改为英文单引号 \'',
    '\uFF1A': '中文冒号“：”，请改为英文冒号 :',
    '\uFF1F': '中文问号“？”，请改为英文问号 ?',
    '\uFF01': '中文感叹号“！”，请改为英文感叹号 !',
    '\u3010': '中文左方括号“【”，请改为英文左方括号 [',
    '\u3011': '中文右方括号“】”，请改为英文右方括号 ]',
    '\uFF5B': '中文左花括号“｛”，请改为英文左花括号 {',
    '\uFF5D': '中文右花括号“｝”，请改为英文右花括号 }',
    '\uFF1C': '全角小于号“＜”，请改为英文小于号 <',
    '\uFF1E': '全角大于号“＞”，请改为英文大于号 >',
    '\uFF1D': '全角等号“＝”，请改为英文等号 =',
    '\uFF0B': '全角加号“＋”，请改为英文加号 +',
    '\u3002': '中文句号“。”，请检查是否误输了中文标点',
    '\u3001': '中文顿号“、”，请检查是否误输了中文标点',
    '\u3000': '全角空格，请切换为英文输入法输入普通半角空格'
  };

  var KEYWORDS = new Set([
    'int', 'long', 'short', 'unsigned', 'signed', 'double', 'float', 'char',
    'bool', 'void', 'string', 'const', 'auto', 'static', 'inline',
    'if', 'else', 'switch', 'case', 'default', 'for', 'while', 'do',
    'break', 'continue', 'return',
    'using', 'namespace', 'typedef', 'sizeof', 'static_cast',
    'true', 'false', 'nullptr', 'NULL', 'struct'
  ]);

  var BUILTIN_TYPE_WORDS = new Set([
    'int', 'long', 'short', 'unsigned', 'signed', 'double', 'float', 'char',
    'bool', 'void', 'string', 'size_t', 'int64_t', 'uint64_t', 'int32_t', 'uint32_t'
  ]);

  function decodeEscape(src, pos, line) {
    if (pos >= src.length) {
      throw new CompileError(line, '第 ' + line + ' 行转义字符不完整');
    }
    var ch = src[pos];
    switch (ch) {
      case 'n': return { ch: '\n', next: pos + 1 };
      case 't': return { ch: '\t', next: pos + 1 };
      case 'r': return { ch: '\r', next: pos + 1 };
      case '\\': return { ch: '\\', next: pos + 1 };
      case '\'': return { ch: '\'', next: pos + 1 };
      case '"': return { ch: '"', next: pos + 1 };
      case 'a': return { ch: '\x07', next: pos + 1 };
      case 'b': return { ch: '\b', next: pos + 1 };
      case 'f': return { ch: '\f', next: pos + 1 };
      case 'v': return { ch: '\v', next: pos + 1 };
      case '?': return { ch: '?', next: pos + 1 };
      case 'x': {
        var hex = '';
        var p = pos + 1;
        while (p < src.length && /[0-9a-fA-F]/.test(src[p]) && hex.length < 2) {
          hex += src[p++];
        }
        if (!hex) throw new CompileError(line, '第 ' + line + ' 行十六进制转义字符 \\x 后缺少数字');
        return { ch: String.fromCharCode(parseInt(hex, 16)), next: p };
      }
      default: {
        if (ch >= '0' && ch <= '7') {
          var oct = ch;
          var p2 = pos + 1;
          while (p2 < src.length && src[p2] >= '0' && src[p2] <= '7' && oct.length < 3) {
            oct += src[p2++];
          }
          return { ch: String.fromCharCode(parseInt(oct, 8) & 0xff), next: p2 };
        }
        return { ch: ch, next: pos + 1 };
      }
    }
  }

  /**
   * Tokenize C++ source code, detecting Chinese punctuation outside strings/comments,
   * handling preprocessor directives (#include, #define, #pragma), and checking bracket matching.
   */
  function tokenize(rawSource) {
    var src = String(rawSource || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    var errors = [];
    var tokens = [];
    var macros = Object.create(null);
    var len = src.length;
    var i = 0;
    var line = 1;
    var lineStart = true;

    while (i < len) {
      var ch = src[i];

      // Newline
      if (ch === '\n') {
        line++;
        i++;
        lineStart = true;
        continue;
      }

      // Horizontal whitespace
      if (ch === ' ' || ch === '\t' || ch === '\v' || ch === '\f') {
        i++;
        continue;
      }

      // Line comment //
      if (ch === '/' && src[i + 1] === '/') {
        i += 2;
        while (i < len && src[i] !== '\n') i++;
        continue;
      }

      // Block comment /* ... */
      if (ch === '/' && src[i + 1] === '*') {
        var commentStartLine = line;
        i += 2;
        var closed = false;
        while (i < len) {
          if (src[i] === '\n') {
            line++;
            i++;
          } else if (src[i] === '*' && src[i + 1] === '/') {
            i += 2;
            closed = true;
            break;
          } else {
            i++;
          }
        }
        if (!closed) {
          errors.push({
            line: commentStartLine,
            message: '第 ' + commentStartLine + ' 行开始的块注释 /* 没有找到对应的结束符 */'
          });
          break;
        }
        continue;
      }

      // Preprocessor directive at start of line
      if (ch === '#' && lineStart) {
        var dirLine = line;
        var dirText = '';
        i++;
        while (i < len) {
          if (src[i] === '\\' && src[i + 1] === '\n') {
            line++;
            i += 2;
            dirText += ' ';
            continue;
          }
          if (src[i] === '/' && src[i + 1] === '/') {
            while (i < len && src[i] !== '\n') i++;
            break;
          }
          if (src[i] === '\n') break;
          dirText += src[i++];
        }
        var trimmedDir = dirText.trim();
        if (/^include\b/.test(trimmedDir)) {
          var incRest = trimmedDir.slice(7).trim();
          if (!incRest ||
              (incRest[0] === '<' && incRest.indexOf('>') === -1) ||
              (incRest[0] === '"' && incRest.slice(1).indexOf('"') === -1) ||
              (incRest[0] !== '<' && incRest[0] !== '"')) {
            errors.push({
              line: dirLine,
              message: '第 ' + dirLine + ' 行 #include 头文件写法不完整，请检查尖括号 < > 或双引号 " "'
            });
          }
        } else if (/^define\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s+(.*))?$/.test(trimmedDir)) {
          var mDef = trimmedDir.match(/^define\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s+(.*))?$/);
          // Only simple object-like macros (not function-like #define F(x))
          var afterName = trimmedDir.slice(6).trim().slice(mDef[1].length);
          if (!afterName.startsWith('(')) {
            var replacement = (mDef[2] || '').trim();
            if (replacement) {
              var subRes = tokenize(replacement);
              if (subRes.errors.length === 0) {
                macros[mDef[1]] = subRes.tokens.filter(function (t) { return t.type !== 'eof'; });
              }
            } else {
              macros[mDef[1]] = [];
            }
          }
        }
        lineStart = false;
        continue;
      }

      lineStart = false;

      // Chinese / full-width punctuation check OUTSIDE strings/chars/comments
      if (CN_PUNCT_MAP[ch]) {
        errors.push({
          line: line,
          message: '第 ' + line + ' 行使用了' + CN_PUNCT_MAP[ch]
        });
        i++;
        continue;
      }

      // String literal "..."
      if (ch === '"') {
        var strLine = line;
        var strVal = '';
        i++;
        var strClosed = false;
        var hasCnCloseQuote = false;
        while (i < len) {
          var sc = src[i];
          if (sc === '"') {
            i++;
            strClosed = true;
            break;
          }
          if (sc === '\n') {
            break;
          }
          if (sc === '\u201D' || sc === '\u201C') {
            hasCnCloseQuote = true;
          }
          if (sc === '\\') {
            try {
              var esc = decodeEscape(src, i + 1, strLine);
              strVal += esc.ch;
              i = esc.next;
            } catch (e) {
              errors.push({ line: e.line || strLine, message: e.message });
              i += 2;
            }
            continue;
          }
          strVal += sc;
          i++;
        }
        if (!strClosed) {
          errors.push({
            line: strLine,
            message: hasCnCloseQuote
              ? '第 ' + strLine + ' 行字符串末尾误用了中文双引号，请改为英文双引号 "'
              : '第 ' + strLine + ' 行的字符串缺少右双引号 "'
          });
        } else {
          // Adjacent string literal concatenation in C++ ("a" "b" -> "ab")
          if (tokens.length > 0 && tokens[tokens.length - 1].type === 'string') {
            tokens[tokens.length - 1].value += strVal;
          } else {
            tokens.push({ type: 'string', value: strVal, line: strLine });
          }
        }
        continue;
      }

      // Character literal '...'
      if (ch === '\'') {
        var chrLine = line;
        var chrVal = '';
        i++;
        var chrClosed = false;
        var hasCnSingleQuote = false;
        while (i < len) {
          var cc = src[i];
          if (cc === '\'') {
            i++;
            chrClosed = true;
            break;
          }
          if (cc === '\n') {
            break;
          }
          if (cc === '\u2018' || cc === '\u2019') {
            hasCnSingleQuote = true;
          }
          if (cc === '\\') {
            try {
              var escC = decodeEscape(src, i + 1, chrLine);
              chrVal += escC.ch;
              i = escC.next;
            } catch (e2) {
              errors.push({ line: e2.line || chrLine, message: e2.message });
              i += 2;
            }
            continue;
          }
          chrVal += cc;
          i++;
        }
        if (!chrClosed) {
          errors.push({
            line: chrLine,
            message: hasCnSingleQuote
              ? '第 ' + chrLine + ' 行字符常量末尾误用了中文单引号，请改为英文单引号 \''
              : '第 ' + chrLine + ' 行的字符常量缺少右单引号 \''
          });
        } else if (chrVal.length === 0) {
          errors.push({
            line: chrLine,
            message: '第 ' + chrLine + ' 行的单引号 \'\' 不能为空字符常量'
          });
        } else if (chrVal.length > 1) {
          errors.push({
            line: chrLine,
            message: '第 ' + chrLine + ' 行的单引号只能放 1 个字符，如果是字符串请改用双引号 "' + chrVal + '"'
          });
        } else {
          tokens.push({ type: 'char', value: chrVal.charCodeAt(0), line: chrLine });
        }
        continue;
      }

      // Numeric literal (integer or floating-point)
      if ((ch >= '0' && ch <= '9') || (ch === '.' && src[i + 1] >= '0' && src[i + 1] <= '9')) {
        var numLine = line;
        var startIdx = i;
        var isFloat = false;

        if (ch === '0' && (src[i + 1] === 'x' || src[i + 1] === 'X')) {
          i += 2;
          var hexDigits = '';
          while (i < len && (/[0-9a-fA-F]/.test(src[i]) || src[i] === '\'')) {
            if (src[i] !== '\'') hexDigits += src[i];
            i++;
          }
          if (!hexDigits) {
            errors.push({ line: numLine, message: '第 ' + numLine + ' 行十六进制数字 0x 后缺少有效数位' });
          } else {
            var sufH = readIntSuffix(src, i);
            i = sufH.next;
            tokens.push(makeIntToken('0x' + hexDigits, sufH.suffix, numLine, 16));
          }
          continue;
        }

        if (ch === '0' && (src[i + 1] === 'b' || src[i + 1] === 'B')) {
          i += 2;
          var binDigits = '';
          while (i < len && (src[i] === '0' || src[i] === '1' || src[i] === '\'')) {
            if (src[i] !== '\'') binDigits += src[i];
            i++;
          }
          if (!binDigits) {
            errors.push({ line: numLine, message: '第 ' + numLine + ' 行二进制数字 0b 后缺少 0 或 1' });
          } else {
            var sufB = readIntSuffix(src, i);
            i = sufB.next;
            tokens.push(makeIntToken('0b' + binDigits, sufB.suffix, numLine, 2));
          }
          continue;
        }

        var numStr = '';
        while (i < len && ((src[i] >= '0' && src[i] <= '9') || src[i] === '\'')) {
          if (src[i] !== '\'') numStr += src[i];
          i++;
        }
        if (i < len && src[i] === '.') {
          isFloat = true;
          numStr += '.';
          i++;
          while (i < len && ((src[i] >= '0' && src[i] <= '9') || src[i] === '\'')) {
            if (src[i] !== '\'') numStr += src[i];
            i++;
          }
        }
        if (i < len && (src[i] === 'e' || src[i] === 'E')) {
          isFloat = true;
          numStr += src[i++];
          if (i < len && (src[i] === '+' || src[i] === '-')) {
            numStr += src[i++];
          }
          var expDigits = '';
          while (i < len && src[i] >= '0' && src[i] <= '9') {
            expDigits += src[i++];
          }
          if (!expDigits) {
            errors.push({ line: numLine, message: '第 ' + numLine + ' 行科学计数法 e 后面缺少指数数字' });
            continue;
          }
          numStr += expDigits;
        }

        if (isFloat) {
          var fType = 'double';
          if (i < len && (src[i] === 'f' || src[i] === 'F')) {
            fType = 'float';
            i++;
          } else if (i < len && (src[i] === 'l' || src[i] === 'L')) {
            i++;
          }
          tokens.push({
            type: 'float',
            cppType: fType,
            value: parseFloat(numStr),
            raw: src.slice(startIdx, i),
            line: numLine
          });
        } else {
          var sufD = readIntSuffix(src, i);
          i = sufD.next;
          // Check invalid trailing identifier right attached to number like 123abc
          if (i < len && /[A-Za-z_]/.test(src[i])) {
            var badTail = '';
            while (i < len && /[A-Za-z0-9_]/.test(src[i])) badTail += src[i++];
            errors.push({
              line: numLine,
              message: '第 ' + numLine + ' 行非法的数字或变量名 "' + numStr + sufD.suffix + badTail + '"（变量名不能以数字开头）'
            });
            continue;
          }
          if (numStr.length > 1 && numStr[0] === '0') {
            if (/[89]/.test(numStr)) {
              errors.push({
                line: numLine,
                message: '第 ' + numLine + ' 行整数字面量 "' + numStr + '" 以 0 开头表示八进制，不能包含数字 8 或 9'
              });
              continue;
            }
            tokens.push(makeIntToken('0o' + numStr.slice(1), sufD.suffix, numLine, 8));
          } else {
            tokens.push(makeIntToken(numStr, sufD.suffix, numLine, 10));
          }
        }
        continue;
      }

      // Identifier or keyword
      if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
        var idLine = line;
        var id = '';
        while (i < len && /[A-Za-z0-9_]/.test(src[i])) {
          id += src[i++];
        }
        if (Object.prototype.hasOwnProperty.call(macros, id)) {
          var expTokens = macros[id];
          for (var mi = 0; mi < expTokens.length; mi++) {
            tokens.push({
              type: expTokens[mi].type,
              value: expTokens[mi].value,
              cppType: expTokens[mi].cppType,
              line: idLine
            });
          }
          continue;
        }
        tokens.push({
          type: KEYWORDS.has(id) ? 'keyword' : 'ident',
          value: id,
          line: idLine
        });
        continue;
      }

      // 3-char operators
      var three = src.slice(i, i + 3);
      if (three === '<<=' || three === '>>=') {
        tokens.push({ type: 'op', value: three, line: line });
        i += 3;
        continue;
      }

      // 2-char operators
      var two = src.slice(i, i + 2);
      if (two === '<<' || two === '>>' || two === '<=' || two === '>=' ||
          two === '==' || two === '!=' || two === '&&' || two === '||' ||
          two === '++' || two === '--' || two === '+=' || two === '-=' ||
          two === '*=' || two === '/=' || two === '%=' || two === '&=' ||
          two === '|=' || two === '^=' || two === '::' || two === '->') {
        tokens.push({ type: 'op', value: two, line: line });
        i += 2;
        continue;
      }

      // 1-char operators & punctuation
      if ('+-*/%&|^~!<>=?:.,;()[]{}'.indexOf(ch) !== -1) {
        var tokType = '();,[]{}'.indexOf(ch) !== -1 ? 'punct' : 'op';
        tokens.push({ type: tokType, value: ch, line: line });
        i++;
        continue;
      }

      // Any other unexpected character (e.g., non-ASCII symbol outside strings)
      errors.push({
        line: line,
        message: '第 ' + line + ' 行出现了 C++ 无法识别的字符 "' + ch + '"，请检查输入法是否为英文状态'
      });
      i++;
    }

    // Check bracket balance across token stream
    if (errors.length === 0) {
      checkBracketBalance(tokens, errors);
    }

    tokens.push({ type: 'eof', value: '', line: line });
    return { tokens: tokens, errors: errors };
  }

  function readIntSuffix(src, pos) {
    var s = '';
    var p = pos;
    while (p < src.length && /[uUlL]/.test(src[p]) && s.length < 3) {
      s += src[p++];
    }
    return { suffix: s, next: p };
  }

  function makeIntToken(bigStr, suffix, line) {
    var val = BigInt(bigStr);
    var up = (suffix || '').toUpperCase();
    var hasU = up.indexOf('U') !== -1;
    var hasLL = up.indexOf('LL') !== -1 || up.indexOf('L') !== -1;
    var cppType;
    if (hasU && hasLL) {
      cppType = 'ull';
    } else if (hasLL) {
      cppType = 'll';
    } else if (hasU) {
      cppType = val <= 4294967295n ? 'uint' : 'ull';
    } else {
      if (val <= 2147483647n) {
        cppType = 'int';
      } else if (val <= 9223372036854775807n) {
        cppType = 'll';
      } else {
        cppType = 'ull';
      }
    }
    return { type: 'int', cppType: cppType, value: val, line: line };
  }

  var BRACKET_NAMES = {
    '(': '左圆括号 (',
    ')': '右圆括号 )',
    '[': '左方括号 [',
    ']': '右方括号 ]',
    '{': '左花括号 {',
    '}': '右花括号 }'
  };
  var MATCHING_OPEN = { ')': '(', ']': '[', '}': '{' };
  var MATCHING_CLOSE = { '(': ')', '[': ']', '{': '}' };

  function checkBracketBalance(tokens, errors) {
    var stack = [];
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.type !== 'punct') continue;
      var v = t.value;
      if (v === '(' || v === '[' || v === '{') {
        stack.push({ ch: v, line: t.line });
      } else if (v === ')' || v === ']' || v === '}') {
        if (stack.length === 0) {
          errors.push({
            line: t.line,
            message: '第 ' + t.line + ' 行多出了一个' + BRACKET_NAMES[v] + '，找不到对应的' + BRACKET_NAMES[MATCHING_OPEN[v]]
          });
          return;
        }
        var top = stack.pop();
        if (top.ch !== MATCHING_OPEN[v]) {
          errors.push({
            line: t.line,
            message: '第 ' + t.line + ' 行的' + BRACKET_NAMES[v] + '与第 ' + top.line + ' 行的' + BRACKET_NAMES[top.ch] + '不配对，请检查括号是否漏写'
          });
          return;
        }
      }
    }
    if (stack.length > 0) {
      var unclosed = stack[stack.length - 1];
      errors.push({
        line: unclosed.line,
        message: '第 ' + unclosed.line + ' 行的' + BRACKET_NAMES[unclosed.ch] + '没有闭合，请检查是否漏写了' + BRACKET_NAMES[MATCHING_CLOSE[unclosed.ch]]
      });
    }
  }

  // ============================================================================
  // 3. Recursive-Descent C++11 Subset Parser
  // ============================================================================

  function parseProgram(tokens) {
    var pos = 0;
    var typeAliases = Object.create(null);

    function cur() {
      return tokens[pos] || tokens[tokens.length - 1];
    }
    function peek(offset) {
      return tokens[pos + (offset || 0)] || tokens[tokens.length - 1];
    }
    function prev() {
      return tokens[pos > 0 ? pos - 1 : 0];
    }
    function atEnd() {
      return cur().type === 'eof';
    }
    function isTok(type, val) {
      var t = cur();
      if (t.type !== type) return false;
      return val === undefined || t.value === val;
    }
    function isVal(val) {
      return cur().value === val;
    }
    function eat(type, val, errMsg) {
      if (isTok(type, val)) {
        return tokens[pos++];
      }
      var errLine = prev() ? prev().line : cur().line;
      if (val === ';') {
        throw new CompileError(errLine, errMsg || ('第 ' + errLine + ' 行语句末尾缺少分号 ;'));
      }
      throw new CompileError(cur().line, errMsg || ('第 ' + cur().line + ' 行语法错误：期望 "' + (val || type) + '"，但遇到了 "' + (cur().value || '文件末尾') + '"'));
    }
    function matchVal(val) {
      if (cur().value === val) {
        pos++;
        return true;
      }
      return false;
    }

    // Check if token sequence starting at idx begins a type specifier
    function isTypeStartAt(idx) {
      var p = idx;
      while (tokens[p] && (tokens[p].value === 'const' || tokens[p].value === 'static' || tokens[p].value === 'inline')) {
        p++;
      }
      var t = tokens[p];
      if (!t) return false;
      if (t.value === 'std' && tokens[p + 1] && tokens[p + 1].value === '::' && tokens[p + 2]) {
        var afterStd = tokens[p + 2].value;
        if (BUILTIN_TYPE_WORDS.has(afterStd) || Object.prototype.hasOwnProperty.call(typeAliases, afterStd)) {
          return true;
        }
        return false;
      }
      if (t.value === 'auto') return true;
      if (BUILTIN_TYPE_WORDS.has(t.value)) return true;
      if ((t.type === 'ident' || t.type === 'keyword') && Object.prototype.hasOwnProperty.call(typeAliases, t.value)) {
        return true;
      }
      return false;
    }

    function tryParseTypeSpecifier() {
      var saved = pos;
      try {
        return parseTypeSpecifier();
      } catch (_) {
        pos = saved;
        return null;
      }
    }

    function parseTypeSpecifier() {
      var line = cur().line;
      var isConst = false;
      var isUnsigned = false;
      var isSigned = false;
      var longCount = 0;
      var isShort = false;
      var base = null;

      while (!atEnd()) {
        var t = cur();
        if (t.value === 'const' || t.value === 'static' || t.value === 'inline') {
          if (t.value === 'const') isConst = true;
          pos++;
          continue;
        }
        if (t.value === 'std' && peek(1).value === '::') {
          var sub = peek(2).value;
          if (BUILTIN_TYPE_WORDS.has(sub) || Object.prototype.hasOwnProperty.call(typeAliases, sub)) {
            pos += 3;
            base = Object.prototype.hasOwnProperty.call(typeAliases, sub) ? typeAliases[sub] : sub;
            continue;
          }
          break;
        }
        if (t.value === 'unsigned') { isUnsigned = true; pos++; continue; }
        if (t.value === 'signed') { isSigned = true; pos++; continue; }
        if (t.value === 'long') { longCount++; pos++; continue; }
        if (t.value === 'short') { isShort = true; pos++; continue; }
        if (!base && (BUILTIN_TYPE_WORDS.has(t.value) || t.value === 'auto')) {
          base = t.value;
          pos++;
          continue;
        }
        if (!base && Object.prototype.hasOwnProperty.call(typeAliases, t.value)) {
          base = typeAliases[t.value];
          pos++;
          continue;
        }
        break;
      }

      if (!base && !isUnsigned && !isSigned && longCount === 0 && !isShort) {
        throw new CompileError(line, '第 ' + line + ' 行缺少有效的变量类型名称');
      }

      var resolved;
      if (base === 'double') {
        resolved = 'double';
      } else if (base === 'float') {
        resolved = 'float';
      } else if (base === 'string') {
        resolved = 'string';
      } else if (base === 'bool') {
        resolved = 'bool';
      } else if (base === 'void') {
        resolved = 'void';
      } else if (base === 'auto') {
        resolved = 'auto';
      } else if (base === 'char') {
        resolved = 'char';
      } else if (base === 'size_t' || base === 'uint64_t' || base === 'ull') {
        resolved = 'ull';
      } else if (base === 'int64_t' || base === 'll') {
        resolved = 'll';
      } else if (base === 'uint32_t' || base === 'uint') {
        resolved = 'uint';
      } else if (isShort || base === 'short') {
        resolved = isUnsigned ? 'uint' : 'short';
      } else if (longCount >= 1) {
        resolved = isUnsigned ? 'ull' : 'll';
      } else if (isUnsigned) {
        resolved = 'uint';
      } else {
        resolved = 'int';
      }

      // Handle pointer asterisk on type (e.g., int *a or char* argv[])
      var ptrDepth = 0;
      while (cur().value === '*') {
        ptrDepth++;
        pos++;
      }

      return { baseType: resolved, isConst: isConst, ptrDepth: ptrDepth, line: line };
    }

    function parseTopLevel() {
      var globals = [];
      var functions = [];

      while (!atEnd()) {
        if (matchVal(';')) continue;

        // using namespace std; OR using ll = long long;
        if (isVal('using')) {
          var uLine = cur().line;
          pos++;
          if (matchVal('namespace')) {
            if (cur().type === 'ident' || cur().type === 'keyword') {
              pos++;
            } else {
              throw new CompileError(uLine, '第 ' + uLine + ' 行 using namespace 后缺少命名空间名（如 std）');
            }
            eat('punct', ';', '第 ' + uLine + ' 行 using namespace 语句末尾缺少分号 ;');
            continue;
          }
          // using Alias = Type;
          if (cur().type === 'ident') {
            var aliasName = tokens[pos++].value;
            eat('op', '=');
            var targetSpec = parseTypeSpecifier();
            typeAliases[aliasName] = targetSpec.baseType;
            eat('punct', ';', '第 ' + uLine + ' 行 using 类型别名末尾缺少分号 ;');
            continue;
          }
          throw new CompileError(uLine, '第 ' + uLine + ' 行 using 语句写法有误');
        }

        // typedef <Type> <Alias>;
        if (isVal('typedef')) {
          var tdLine = cur().line;
          pos++;
          var tdSpec = parseTypeSpecifier();
          if (cur().type !== 'ident' && cur().type !== 'keyword') {
            throw new CompileError(tdLine, '第 ' + tdLine + ' 行 typedef 后缺少新类型别名');
          }
          var tdAlias = tokens[pos++].value;
          typeAliases[tdAlias] = tdSpec.baseType;
          eat('punct', ';', '第 ' + tdLine + ' 行 typedef 语句末尾缺少分号 ;');
          continue;
        }

        if (!isTypeStartAt(pos)) {
          throw new CompileError(
            cur().line,
            '第 ' + cur().line + ' 行出现了函数外的非法语句 "' + cur().value + '"（执行语句需要写在 int main() 的花括号内）'
          );
        }

        var spec = parseTypeSpecifier();
        if (cur().type !== 'ident' && cur().value !== 'main') {
          throw new CompileError(cur().line, '第 ' + cur().line + ' 行类型 "' + spec.baseType + '" 后缺少变量名或函数名');
        }
        var firstNameTok = tokens[pos++];

        // Function definition or prototype: Type name ( ... )
        if (isVal('(')) {
          pos++; // eat '('
          var params = parseParamList();
          eat('punct', ')');
          if (matchVal(';')) {
            functions.push({
              kind: 'FuncProto',
              name: firstNameTok.value,
              returnType: spec.baseType,
              params: params,
              line: firstNameTok.line
            });
          } else if (isVal('{')) {
            var body = parseBlock();
            functions.push({
              kind: 'FuncDef',
              name: firstNameTok.value,
              returnType: spec.baseType,
              params: params,
              body: body,
              line: firstNameTok.line
            });
          } else {
            throw new CompileError(cur().line, '第 ' + cur().line + ' 行函数 "' + firstNameTok.value + '" 参数括号后缺少左花括号 {');
          }
        } else {
          // Global variable declaration(s)
          var decls = parseRestOfVarDecls(spec, firstNameTok);
          eat('punct', ';', '第 ' + prev().line + ' 行全局变量声明末尾缺少分号 ;');
          globals.push({
            kind: 'VarDecl',
            baseType: spec.baseType,
            isConst: spec.isConst,
            decls: decls,
            isGlobal: true,
            line: firstNameTok.line
          });
        }
      }

      return { kind: 'Program', globals: globals, functions: functions };
    }

    function parseParamList() {
      var params = [];
      if (isVal(')')) return params;
      if (isVal('void') && peek(1).value === ')') {
        pos++;
        return params;
      }
      while (!atEnd()) {
        var pSpec = parseTypeSpecifier();
        var isRef = false;
        if (matchVal('&')) isRef = true;
        while (matchVal('*')) pSpec.ptrDepth++;
        var pName = null;
        var pLine = cur().line;
        if (cur().type === 'ident') {
          pName = tokens[pos++].value;
        }
        var isArr = false;
        while (matchVal('[')) {
          isArr = true;
          if (!isVal(']')) parseExpr();
          eat('punct', ']');
        }
        var defaultExpr = null;
        if (matchVal('=')) {
          defaultExpr = parseAssignExpr();
        }
        params.push({
          name: pName || ('_arg' + params.length),
          type: pSpec.baseType,
          isRef: isRef,
          isArray: isArr || pSpec.ptrDepth > 0,
          defaultExpr: defaultExpr,
          line: pLine
        });
        if (!matchVal(',')) break;
      }
      return params;
    }

    function parseRestOfVarDecls(spec, firstNameTok) {
      var decls = [];
      var nameTok = firstNameTok;
      var firstPtr = spec.ptrDepth;

      while (true) {
        var dims = [];
        while (matchVal('[')) {
          if (matchVal(']')) {
            dims.push(null);
          } else {
            dims.push(parseExpr());
            eat('punct', ']');
          }
        }
        var init = null;
        var initKind = 'none';
        if (matchVal('=')) {
          if (isVal('{')) {
            init = parseBraceInit();
            initKind = 'brace';
          } else {
            init = parseAssignExpr();
            initKind = 'expr';
          }
        } else if (isVal('{')) {
          init = parseBraceInit();
          initKind = 'brace';
        } else if (dims.length === 0 && isVal('(')) {
          // Constructor syntax: string s("abc"); or string s(5, 'a'); or int x(10);
          pos++;
          var ctorArgs = [];
          if (!isVal(')')) {
            ctorArgs.push(parseAssignExpr());
            while (matchVal(',')) {
              ctorArgs.push(parseAssignExpr());
            }
          }
          eat('punct', ')');
          init = ctorArgs;
          initKind = 'ctor';
        }

        decls.push({
          name: nameTok.value,
          dims: dims,
          ptrDepth: firstPtr,
          init: init,
          initKind: initKind,
          line: nameTok.line
        });

        if (!matchVal(',')) break;
        firstPtr = 0;
        while (matchVal('*')) firstPtr++;
        if (cur().type !== 'ident') {
          throw new CompileError(cur().line, '第 ' + cur().line + ' 行逗号后面缺少变量名');
        }
        nameTok = tokens[pos++];
      }
      return decls;
    }

    function parseBraceInit() {
      var bLine = cur().line;
      eat('punct', '{');
      var items = [];
      while (!atEnd() && !isVal('}')) {
        if (isVal('{')) {
          items.push(parseBraceInit());
        } else {
          items.push(parseAssignExpr());
        }
        if (!matchVal(',')) break;
      }
      eat('punct', '}');
      return { kind: 'BraceInit', items: items, line: bLine };
    }

    function parseBlock() {
      var bLine = cur().line;
      eat('punct', '{');
      var stmts = [];
      while (!atEnd() && !isVal('}')) {
        stmts.push(parseStatement());
      }
      eat('punct', '}');
      return { kind: 'Block', stmts: stmts, line: bLine };
    }

    function parseStatement() {
      var t = cur();
      if (isVal(';')) {
        pos++;
        return { kind: 'Empty', line: t.line };
      }
      if (isVal('{')) {
        return parseBlock();
      }
      if (isVal('if')) {
        return parseIf();
      }
      if (isVal('switch')) {
        return parseSwitch();
      }
      if (isVal('for')) {
        return parseFor();
      }
      if (isVal('while')) {
        return parseWhile();
      }
      if (isVal('do')) {
        return parseDoWhile();
      }
      if (isVal('break')) {
        pos++;
        eat('punct', ';', '第 ' + t.line + ' 行 break 语句末尾缺少分号 ;');
        return { kind: 'Break', line: t.line };
      }
      if (isVal('continue')) {
        pos++;
        eat('punct', ';', '第 ' + t.line + ' 行 continue 语句末尾缺少分号 ;');
        return { kind: 'Continue', line: t.line };
      }
      if (isVal('return')) {
        pos++;
        var retExpr = null;
        if (!isVal(';')) {
          retExpr = parseExpr();
        }
        eat('punct', ';', '第 ' + prev().line + ' 行 return 语句末尾缺少分号 ;');
        return { kind: 'Return', expr: retExpr, line: t.line };
      }

      // Local typedef / using
      if (isVal('using')) {
        var uLine = t.line;
        pos++;
        if (matchVal('namespace')) {
          pos++;
          eat('punct', ';');
          return { kind: 'Empty', line: uLine };
        }
        if (cur().type === 'ident') {
          var al = tokens[pos++].value;
          eat('op', '=');
          var sp = parseTypeSpecifier();
          typeAliases[al] = sp.baseType;
          eat('punct', ';');
          return { kind: 'Empty', line: uLine };
        }
      }

      // Local variable declaration vs functional cast expression like int(x);
      if (isLocalVarDeclStart()) {
        var spec = parseTypeSpecifier();
        if (cur().type !== 'ident') {
          throw new CompileError(cur().line, '第 ' + cur().line + ' 行类型 "' + spec.baseType + '" 后缺少变量名');
        }
        var firstNameTok = tokens[pos++];
        var decls = parseRestOfVarDecls(spec, firstNameTok);
        eat('punct', ';', '第 ' + prev().line + ' 行变量定义末尾缺少分号 ;');
        return {
          kind: 'VarDecl',
          baseType: spec.baseType,
          isConst: spec.isConst,
          decls: decls,
          isGlobal: false,
          line: firstNameTok.line
        };
      }

      var expr = parseExpr();
      eat('punct', ';', '第 ' + prev().line + ' 行语句末尾缺少分号 ;');
      return { kind: 'ExprStmt', expr: expr, line: t.line };
    }

    function isLocalVarDeclStart() {
      if (!isTypeStartAt(pos)) return false;
      // Distinguish functional cast `double(x);` (next after single type word is `(`) from `double x(1);` (next is ident)
      var saved = pos;
      try {
        parseTypeSpecifier();
        var nextIsIdent = cur().type === 'ident';
        pos = saved;
        return nextIsIdent;
      } catch (_) {
        pos = saved;
        return false;
      }
    }

    function parseIf() {
      var line = cur().line;
      eat('keyword', 'if');
      eat('punct', '(', '第 ' + line + ' 行 if 后面需要跟英文圆括号 (条件)');
      if (isVal(')')) {
        throw new CompileError(cur().line, '第 ' + cur().line + ' 行 if() 括号里的判断条件不能为空');
      }
      var cond = parseExpr();
      eat('punct', ')');
      var thenStmt = parseStatement();
      var elseStmt = null;
      if (matchVal('else')) {
        elseStmt = parseStatement();
      }
      return { kind: 'If', cond: cond, thenStmt: thenStmt, elseStmt: elseStmt, line: line };
    }

    function parseSwitch() {
      var line = cur().line;
      eat('keyword', 'switch');
      eat('punct', '(', '第 ' + line + ' 行 switch 后面需要跟英文圆括号 (表达式)');
      var expr = parseExpr();
      eat('punct', ')');
      eat('punct', '{', '第 ' + cur().line + ' 行 switch 后面需要跟花括号 { ... }');
      var items = [];
      while (!atEnd() && !isVal('}')) {
        if (matchVal('case')) {
          var cLine = prev().line;
          var cExpr = parseAssignExpr();
          eat('op', ':', '第 ' + cLine + ' 行 case 常量后面缺少英文冒号 :');
          items.push({ kind: 'CaseLabel', expr: cExpr, line: cLine });
        } else if (matchVal('default')) {
          var dLine = prev().line;
          eat('op', ':', '第 ' + dLine + ' 行 default 后面缺少英文冒号 :');
          items.push({ kind: 'DefaultLabel', line: dLine });
        } else {
          items.push({ kind: 'SwitchStmt', stmt: parseStatement() });
        }
      }
      eat('punct', '}');
      return { kind: 'Switch', expr: expr, items: items, line: line };
    }

    function parseFor() {
      var line = cur().line;
      eat('keyword', 'for');
      eat('punct', '(', '第 ' + line + ' 行 for 后面需要跟英文圆括号 (初始; 条件; 更新)');

      // Check C++11 range-based for: for (Type [&]var : containerExpr) stmt
      if (isTypeStartAt(pos)) {
        var savedRange = pos;
        var rSpec = tryParseTypeSpecifier();
        if (rSpec) {
          var rIsRef = matchVal('&');
          if (cur().type === 'ident' && peek(1).value === ':') {
            var rVarTok = tokens[pos++];
            pos++; // eat ':'
            var rContainer = parseExpr();
            eat('punct', ')');
            var rBody = parseStatement();
            return {
              kind: 'RangeFor',
              varType: rSpec.baseType,
              isRef: rIsRef,
              varName: rVarTok.value,
              varLine: rVarTok.line,
              container: rContainer,
              body: rBody,
              line: line
            };
          }
        }
        pos = savedRange;
      }

      var init = null;
      if (matchVal(';')) {
        init = null;
      } else if (isLocalVarDeclStart()) {
        var spec = parseTypeSpecifier();
        var firstNameTok = eat('ident', undefined, '第 ' + cur().line + ' 行 for 循环变量缺少变量名');
        var decls = parseRestOfVarDecls(spec, firstNameTok);
        eat('punct', ';', '第 ' + prev().line + ' 行 for 循环第一部分后面缺少分号 ;');
        init = {
          kind: 'VarDecl',
          baseType: spec.baseType,
          isConst: spec.isConst,
          decls: decls,
          isGlobal: false,
          line: firstNameTok.line
        };
      } else {
        init = { kind: 'ExprStmt', expr: parseExpr(), line: cur().line };
        eat('punct', ';', '第 ' + prev().line + ' 行 for 循环第一部分后面缺少分号 ;');
      }

      var cond = null;
      if (!matchVal(';')) {
        cond = parseExpr();
        eat('punct', ';', '第 ' + prev().line + ' 行 for 循环条件后面缺少第二个分号 ;');
      }

      var step = null;
      if (!isVal(')')) {
        step = parseExpr();
      }
      eat('punct', ')');
      var body = parseStatement();
      return { kind: 'For', init: init, cond: cond, step: step, body: body, line: line };
    }

    function parseWhile() {
      var line = cur().line;
      eat('keyword', 'while');
      eat('punct', '(', '第 ' + line + ' 行 while 后面需要跟英文圆括号 (条件)');
      if (isVal(')')) {
        throw new CompileError(cur().line, '第 ' + cur().line + ' 行 while() 括号里的循环条件不能为空');
      }
      var cond = parseExpr();
      eat('punct', ')');
      var body = parseStatement();
      return { kind: 'While', cond: cond, body: body, line: line };
    }

    function parseDoWhile() {
      var line = cur().line;
      eat('keyword', 'do');
      var body = parseStatement();
      eat('keyword', 'while', '第 ' + cur().line + ' 行 do 循环体后面缺少 while (条件);');
      eat('punct', '(');
      var cond = parseExpr();
      eat('punct', ')');
      eat('punct', ';', '第 ' + prev().line + ' 行 do-while 循环末尾缺少分号 ;');
      return { kind: 'DoWhile', body: body, cond: cond, line: line };
    }

    // ---- Expressions (14-Level C++11 Precedence) ----

    // Level 1: Comma operator
    function parseExpr() {
      var left = parseAssignExpr();
      while (isVal(',')) {
        var opTok = tokens[pos++];
        var right = parseAssignExpr();
        left = { kind: 'Comma', left: left, right: right, line: opTok.line };
      }
      return left;
    }

    var ASSIGN_OPS = new Set(['=', '+=', '-=', '*=', '/=', '%=', '<<=', '>>=', '&=', '|=', '^=']);

    // Level 2: Assignment & Ternary ?: (Right-to-Left)
    function parseAssignExpr() {
      var left = parseLogicalOr();
      if (isVal('?')) {
        var qTok = tokens[pos++];
        var thenExpr = parseExpr();
        eat('op', ':', '第 ' + qTok.line + ' 行三目运算符 ? 后面缺少冒号 :');
        var elseExpr = parseAssignExpr();
        return { kind: 'Ternary', cond: left, thenExpr: thenExpr, elseExpr: elseExpr, line: qTok.line };
      }
      if (cur().type === 'op' && ASSIGN_OPS.has(cur().value)) {
        var opTok = tokens[pos++];
        var right = parseAssignExpr();
        return { kind: 'Assign', op: opTok.value, target: left, value: right, line: opTok.line };
      }
      return left;
    }

    function parseLogicalOr() {
      var left = parseLogicalAnd();
      while (isVal('||')) {
        var opTok = tokens[pos++];
        var right = parseLogicalAnd();
        left = { kind: 'Logical', op: '||', left: left, right: right, line: opTok.line };
      }
      return left;
    }

    function parseLogicalAnd() {
      var left = parseBitOr();
      while (isVal('&&')) {
        var opTok = tokens[pos++];
        var right = parseBitOr();
        left = { kind: 'Logical', op: '&&', left: left, right: right, line: opTok.line };
      }
      return left;
    }

    function parseBitOr() {
      var left = parseBitXor();
      while (isVal('|')) {
        var opTok = tokens[pos++];
        var right = parseBitXor();
        left = { kind: 'Binary', op: '|', left: left, right: right, line: opTok.line };
      }
      return left;
    }

    function parseBitXor() {
      var left = parseBitAnd();
      while (isVal('^')) {
        var opTok = tokens[pos++];
        var right = parseBitAnd();
        left = { kind: 'Binary', op: '^', left: left, right: right, line: opTok.line };
      }
      return left;
    }

    function parseBitAnd() {
      var left = parseEquality();
      while (isVal('&')) {
        var opTok = tokens[pos++];
        var right = parseEquality();
        left = { kind: 'Binary', op: '&', left: left, right: right, line: opTok.line };
      }
      return left;
    }

    function parseEquality() {
      var left = parseRelational();
      while (isVal('==') || isVal('!=')) {
        var opTok = tokens[pos++];
        var right = parseRelational();
        left = { kind: 'Binary', op: opTok.value, left: left, right: right, line: opTok.line };
      }
      return left;
    }

    function parseRelational() {
      var left = parseShift();
      while (isVal('<') || isVal('<=') || isVal('>') || isVal('>=')) {
        var opTok = tokens[pos++];
        var right = parseShift();
        left = { kind: 'Binary', op: opTok.value, left: left, right: right, line: opTok.line };
      }
      return left;
    }

    function parseShift() {
      var left = parseAdditive();
      while (isVal('<<') || isVal('>>')) {
        var opTok = tokens[pos++];
        var right = parseAdditive();
        left = { kind: 'ShiftOrStream', op: opTok.value, left: left, right: right, line: opTok.line };
      }
      return left;
    }

    function parseAdditive() {
      var left = parseMultiplicative();
      while (isVal('+') || isVal('-')) {
        var opTok = tokens[pos++];
        var right = parseMultiplicative();
        left = { kind: 'Binary', op: opTok.value, left: left, right: right, line: opTok.line };
      }
      return left;
    }

    function parseMultiplicative() {
      var left = parseUnary();
      while (isVal('*') || isVal('/') || isVal('%')) {
        var opTok = tokens[pos++];
        var right = parseUnary();
        left = { kind: 'Binary', op: opTok.value, left: left, right: right, line: opTok.line };
      }
      return left;
    }

    function parseUnary() {
      var t = cur();

      // C-style cast: (Type) unaryExpr
      if (isVal('(') && isTypeStartAt(pos + 1)) {
        var saved = pos;
        pos++; // eat '('
        var castSpec = tryParseTypeSpecifier();
        if (castSpec && castSpec.ptrDepth === 0 && matchVal(')')) {
          // Make sure what follows can start a unary expression (not `;`, `,`, `)`, etc.)
          var nxt = cur();
          var canStartExpr = nxt.type === 'int' || nxt.type === 'float' || nxt.type === 'char' ||
            nxt.type === 'string' || nxt.type === 'ident' || nxt.type === 'keyword' ||
            nxt.value === '(' || nxt.value === '+' || nxt.value === '-' ||
            nxt.value === '!' || nxt.value === '~' || nxt.value === '++' ||
            nxt.value === '--' || nxt.value === '*' || nxt.value === '&';
          if (canStartExpr) {
            var operand = parseUnary();
            return { kind: 'Cast', targetType: castSpec.baseType, expr: operand, line: t.line };
          }
        }
        pos = saved;
      }

      if (isVal('sizeof')) {
        pos++;
        if (isVal('(') && isTypeStartAt(pos + 1)) {
          var savedSz = pos;
          pos++;
          var szSpec = tryParseTypeSpecifier();
          if (szSpec && matchVal(')')) {
            return { kind: 'SizeofType', targetType: szSpec.baseType, line: t.line };
          }
          pos = savedSz;
        }
        var szExpr = isVal('(') ? parsePrimary() : parseUnary();
        return { kind: 'SizeofExpr', expr: szExpr, line: t.line };
      }

      if (isVal('++') || isVal('--')) {
        pos++;
        return { kind: 'PrefixUpdate', op: t.value, expr: parseUnary(), line: t.line };
      }

      if (isVal('+') || isVal('-') || isVal('!') || isVal('~') || isVal('&') || isVal('*')) {
        pos++;
        return { kind: 'Unary', op: t.value, expr: parseUnary(), line: t.line };
      }

      return parsePostfix();
    }

    function parsePostfix() {
      var expr = parsePrimary();

      while (!atEnd()) {
        if (matchVal('[')) {
          var idxLine = prev().line;
          var idxExpr = parseExpr();
          eat('punct', ']');
          expr = { kind: 'Subscript', target: expr, index: idxExpr, line: idxLine };
          continue;
        }
        if (matchVal('(')) {
          var callLine = prev().line;
          var args = [];
          if (!isVal(')')) {
            args.push(parseAssignExpr());
            while (matchVal(',')) {
              args.push(parseAssignExpr());
            }
          }
          eat('punct', ')');
          expr = { kind: 'Call', callee: expr, args: args, line: callLine };
          continue;
        }
        if (matchVal('.') || matchVal('->')) {
          var memLine = prev().line;
          if (cur().type !== 'ident' && cur().type !== 'keyword') {
            throw new CompileError(memLine, '第 ' + memLine + ' 行点号 . 后面缺少成员名或方法名');
          }
          var prop = tokens[pos++].value;
          expr = { kind: 'Member', object: expr, property: prop, line: memLine };
          continue;
        }
        if (isVal('++') || isVal('--')) {
          var upTok = tokens[pos++];
          expr = { kind: 'PostfixUpdate', op: upTok.value, expr: expr, line: upTok.line };
          continue;
        }
        break;
      }

      return expr;
    }

    function parsePrimary() {
      var t = cur();

      if (t.type === 'int') {
        pos++;
        return { kind: 'Literal', cppType: t.cppType, value: t.value, line: t.line };
      }
      if (t.type === 'float') {
        pos++;
        return { kind: 'Literal', cppType: t.cppType, value: t.value, line: t.line };
      }
      if (t.type === 'char') {
        pos++;
        return { kind: 'Literal', cppType: 'char', value: BigInt.asIntN(8, BigInt(t.value)), line: t.line };
      }
      if (t.type === 'string') {
        pos++;
        return { kind: 'Literal', cppType: 'string', value: t.value, line: t.line };
      }
      if (t.value === 'true' || t.value === 'false') {
        pos++;
        return { kind: 'Literal', cppType: 'bool', value: t.value === 'true' ? 1n : 0n, line: t.line };
      }
      if (t.value === 'nullptr' || t.value === 'NULL') {
        pos++;
        return { kind: 'Literal', cppType: 'int', value: 0n, line: t.line };
      }

      // static_cast<Type>(expr)
      if (t.value === 'static_cast') {
        pos++;
        eat('op', '<');
        var scType = parseTypeSpecifier();
        eat('op', '>');
        eat('punct', '(');
        var scExpr = parseExpr();
        eat('punct', ')');
        return { kind: 'Cast', targetType: scType.baseType, expr: scExpr, line: t.line };
      }

      // Parenthesized expression (expr)
      if (matchVal('(')) {
        if (isVal(')')) {
          throw new CompileError(t.line, '第 ' + t.line + ' 行圆括号 () 内缺少表达式');
        }
        var inner = parseExpr();
        eat('punct', ')');
        return inner;
      }

      // Qualified names: std::cin, std::string::npos, ios::sync_with_stdio, string::npos
      if ((t.type === 'ident' || t.type === 'keyword') && peek(1).value === '::') {
        var parts = [tokens[pos++].value];
        while (matchVal('::')) {
          if (cur().type !== 'ident' && cur().type !== 'keyword') {
            throw new CompileError(t.line, '第 ' + t.line + ' 行 :: 后面缺少名称');
          }
          parts.push(tokens[pos++].value);
        }
        var lastName = parts[parts.length - 1];
        // Functional cast like std::string("abc")
        if ((lastName === 'string' || Object.prototype.hasOwnProperty.call(typeAliases, lastName)) && isVal('(')) {
          pos++;
          var fArgs = [];
          if (!isVal(')')) {
            fArgs.push(parseAssignExpr());
            while (matchVal(',')) fArgs.push(parseAssignExpr());
          }
          eat('punct', ')');
          var targetT = Object.prototype.hasOwnProperty.call(typeAliases, lastName) ? typeAliases[lastName] : lastName;
          return { kind: 'FunctionalCast', targetType: targetT, args: fArgs, line: t.line };
        }
        return { kind: 'QualifiedIdent', parts: parts, name: lastName, line: t.line };
      }

      // Functional cast: int(x), double(a), char(c), bool(b), string("hi")
      if (isTypeStartAt(pos)) {
        var savedFc = pos;
        var fcSpec = tryParseTypeSpecifier();
        if (fcSpec && fcSpec.ptrDepth === 0 && matchVal('(')) {
          var fcArgs = [];
          if (!isVal(')')) {
            fcArgs.push(parseAssignExpr());
            while (matchVal(',')) fcArgs.push(parseAssignExpr());
          }
          eat('punct', ')');
          return { kind: 'FunctionalCast', targetType: fcSpec.baseType, args: fcArgs, line: t.line };
        }
        pos = savedFc;
      }

      if (t.type === 'ident') {
        pos++;
        return { kind: 'Ident', name: t.value, line: t.line };
      }

      throw new CompileError(
        t.line,
        '第 ' + t.line + ' 行语法错误：此处不应该出现 "' + (t.value || '文件末尾') + '"，请检查表达式或标点符号'
      );
    }

    return parseTopLevel();
  }

  // ============================================================================
  // 4. Static Scope & Semantic Analyzer (Undeclared Variables, main(), Empty Skeleton)
  // ============================================================================

  var BUILTIN_SYMBOLS = new Set([
    // Streams & Manipulators
    'cin', 'cout', 'cerr', 'clog', 'endl', 'flush',
    'fixed', 'defaultfloat', 'scientific', 'left', 'right',
    'boolalpha', 'noboolalpha', 'setprecision', 'setw', 'setfill',
    'sync_with_stdio',
    // Constants
    'INT_MAX', 'INT_MIN', 'UINT_MAX', 'LLONG_MAX', 'LLONG_MIN', 'ULLONG_MAX',
    'SHRT_MAX', 'SHRT_MIN', 'CHAR_MAX', 'CHAR_MIN', 'EOF', 'M_PI', 'npos',
    // C stdio
    'scanf', 'printf', 'getchar', 'putchar', 'puts', 'gets', 'getline',
    // Math & Algorithm
    'abs', 'llabs', 'labs', 'fabs', 'min', 'max', 'swap', '__gcd', 'gcd',
    'pow', 'sqrt', 'cbrt', 'ceil', 'floor', 'round', 'trunc',
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
    'log', 'log10', 'log2', 'exp', 'hypot', 'fmod',
    // Character & C-string & Memory
    'isdigit', 'isalpha', 'isalnum', 'isupper', 'islower', 'isspace', 'ispunct',
    'toupper', 'tolower',
    'strlen', 'strcmp', 'strcpy', 'strncpy', 'strcat', 'memset', 'memcpy',
    // STL & Conversion
    'sort', 'reverse', 'to_string', 'stoi', 'stol', 'stoll', 'stod', 'stof', 'atoi', 'atof',
    'exit'
  ]);

  function analyzeProgram(ast) {
    var errors = [];
    var globalScope = new Set(BUILTIN_SYMBOLS);
    var funcMap = Object.create(null);
    var hasMain = false;
    var mainFunc = null;

    function pushErr(line, msg) {
      errors.push({ line: line || 1, message: msg });
    }

    function checkExpr(expr, scopes) {
      if (!expr) return;
      switch (expr.kind) {
        case 'Literal':
        case 'SizeofType':
          return;
        case 'Ident': {
          var found = false;
          for (var si = scopes.length - 1; si >= 0; si--) {
            if (scopes[si].has(expr.name)) { found = true; break; }
          }
          if (!found && !globalScope.has(expr.name)) {
            pushErr(expr.line, '第 ' + expr.line + ' 行使用了未声明的变量或函数 "' + expr.name + '"，请检查拼写或先声明再使用');
          }
          return;
        }
        case 'QualifiedIdent': {
          var qName = expr.name;
          var qFirst = expr.parts[0];
          if (qFirst === 'ios' || qFirst === 'ios_base') return;
          if ((qFirst === 'string' || (expr.parts[0] === 'std' && expr.parts[1] === 'string')) && qName === 'npos') return;
          if (!globalScope.has(qName)) {
            pushErr(expr.line, '第 ' + expr.line + ' 行使用了未定义的标准库名称 "' + expr.parts.join('::') + '"');
          }
          return;
        }
        case 'Comma':
        case 'Logical':
        case 'Binary':
        case 'ShiftOrStream':
          checkExpr(expr.left, scopes);
          checkExpr(expr.right, scopes);
          return;
        case 'Assign':
          checkExpr(expr.target, scopes);
          checkExpr(expr.value, scopes);
          return;
        case 'Ternary':
          checkExpr(expr.cond, scopes);
          checkExpr(expr.thenExpr, scopes);
          checkExpr(expr.elseExpr, scopes);
          return;
        case 'Unary':
        case 'PrefixUpdate':
        case 'PostfixUpdate':
        case 'Cast':
        case 'SizeofExpr':
          checkExpr(expr.expr, scopes);
          return;
        case 'FunctionalCast':
          for (var fi = 0; fi < expr.args.length; fi++) checkExpr(expr.args[fi], scopes);
          return;
        case 'Subscript':
          checkExpr(expr.target, scopes);
          checkExpr(expr.index, scopes);
          return;
        case 'Member':
          checkExpr(expr.object, scopes);
          return;
        case 'Call':
          checkExpr(expr.callee, scopes);
          for (var ai = 0; ai < expr.args.length; ai++) checkExpr(expr.args[ai], scopes);
          return;
        case 'BraceInit':
          for (var bi = 0; bi < expr.items.length; bi++) checkExpr(expr.items[bi], scopes);
          return;
      }
    }

    function checkVarDecl(stmt, scopes, targetSet) {
      for (var i = 0; i < stmt.decls.length; i++) {
        var d = stmt.decls[i];
        for (var di = 0; di < d.dims.length; di++) {
          if (d.dims[di]) checkExpr(d.dims[di], scopes);
        }
        if (targetSet.has(d.name) && !BUILTIN_SYMBOLS.has(d.name)) {
          pushErr(d.line, '第 ' + d.line + ' 行在同一作用域内重复定义了变量 "' + d.name + '"');
        }
        // In C++, variable is in scope inside its own initializer too (though we check init cleanly)
        if (d.initKind === 'expr' || d.initKind === 'brace') {
          targetSet.add(d.name);
          checkExpr(d.init, scopes);
        } else if (d.initKind === 'ctor') {
          for (var ci = 0; ci < d.init.length; ci++) checkExpr(d.init[ci], scopes);
          targetSet.add(d.name);
        } else {
          targetSet.add(d.name);
        }
      }
    }

    function checkStmt(stmt, scopes, loopDepth, switchDepth) {
      if (!stmt) return;
      switch (stmt.kind) {
        case 'Empty':
          return;
        case 'Block': {
          var blockSet = new Set();
          scopes.push(blockSet);
          for (var i = 0; i < stmt.stmts.length; i++) {
            checkStmt(stmt.stmts[i], scopes, loopDepth, switchDepth);
          }
          scopes.pop();
          return;
        }
        case 'VarDecl':
          checkVarDecl(stmt, scopes, scopes[scopes.length - 1]);
          return;
        case 'ExprStmt':
          checkExpr(stmt.expr, scopes);
          return;
        case 'If':
          checkExpr(stmt.cond, scopes);
          checkStmt(stmt.thenStmt, scopes, loopDepth, switchDepth);
          if (stmt.elseStmt) checkStmt(stmt.elseStmt, scopes, loopDepth, switchDepth);
          return;
        case 'Switch': {
          checkExpr(stmt.expr, scopes);
          var swSet = new Set();
          scopes.push(swSet);
          for (var si = 0; si < stmt.items.length; si++) {
            var it = stmt.items[si];
            if (it.kind === 'CaseLabel') checkExpr(it.expr, scopes);
            else if (it.kind === 'SwitchStmt') checkStmt(it.stmt, scopes, loopDepth, switchDepth + 1);
          }
          scopes.pop();
          return;
        }
        case 'For': {
          var forSet = new Set();
          scopes.push(forSet);
          if (stmt.init) {
            if (stmt.init.kind === 'VarDecl') checkVarDecl(stmt.init, scopes, forSet);
            else checkStmt(stmt.init, scopes, loopDepth, switchDepth);
          }
          if (stmt.cond) checkExpr(stmt.cond, scopes);
          if (stmt.step) checkExpr(stmt.step, scopes);
          checkStmt(stmt.body, scopes, loopDepth + 1, switchDepth);
          scopes.pop();
          return;
        }
        case 'RangeFor': {
          checkExpr(stmt.container, scopes);
          var rfSet = new Set([stmt.varName]);
          scopes.push(rfSet);
          checkStmt(stmt.body, scopes, loopDepth + 1, switchDepth);
          scopes.pop();
          return;
        }
        case 'While':
          checkExpr(stmt.cond, scopes);
          checkStmt(stmt.body, scopes, loopDepth + 1, switchDepth);
          return;
        case 'DoWhile':
          checkStmt(stmt.body, scopes, loopDepth + 1, switchDepth);
          checkExpr(stmt.cond, scopes);
          return;
        case 'Break':
          if (loopDepth === 0 && switchDepth === 0) {
            pushErr(stmt.line, '第 ' + stmt.line + ' 行的 break 语句只能写在循环（for/while）或 switch 内部');
          }
          return;
        case 'Continue':
          if (loopDepth === 0) {
            pushErr(stmt.line, '第 ' + stmt.line + ' 行的 continue 语句只能写在循环（for/while/do-while）内部');
          }
          return;
        case 'Return':
          if (stmt.expr) checkExpr(stmt.expr, scopes);
          return;
      }
    }

    // Register globals
    var definedGlobals = new Set();
    for (var gi = 0; gi < ast.globals.length; gi++) {
      var g = ast.globals[gi];
      for (var gdi = 0; gdi < g.decls.length; gdi++) {
        var gd = g.decls[gdi];
        if (definedGlobals.has(gd.name)) {
          pushErr(gd.line, '第 ' + gd.line + ' 行重复定义了全局变量 "' + gd.name + '"');
        }
        definedGlobals.add(gd.name);
        globalScope.add(gd.name);
      }
      checkVarDecl(g, [new Set()], new Set());
    }

    // Register function signatures first
    for (var fi = 0; fi < ast.functions.length; fi++) {
      var fn = ast.functions[fi];
      globalScope.add(fn.name);
      if (fn.kind === 'FuncDef') {
        if (funcMap[fn.name]) {
          pushErr(fn.line, '第 ' + fn.line + ' 行重复定义了函数 "' + fn.name + '"');
        }
        funcMap[fn.name] = fn;
        if (fn.name === 'main') {
          hasMain = true;
          mainFunc = fn;
        }
      }
    }

    if (!hasMain) {
      pushErr(1, '缺少主函数 int main()，C++ 程序需要从 main 函数开始执行');
    }

    // Check function bodies
    for (var fbi = 0; fbi < ast.functions.length; fbi++) {
      var fDef = ast.functions[fbi];
      if (fDef.kind !== 'FuncDef') continue;
      var paramSet = new Set();
      for (var pi = 0; pi < fDef.params.length; pi++) {
        paramSet.add(fDef.params[pi].name);
      }
      var scopes = [paramSet];
      for (var bsi = 0; bsi < fDef.body.stmts.length; bsi++) {
        checkStmt(fDef.body.stmts[bsi], scopes, 0, 0);
      }
    }

    var isEmptySkeleton = false;
    if (hasMain && mainFunc && ast.globals.length === 0 && Object.keys(funcMap).length === 1) {
      isEmptySkeleton = checkIsSkeletonStmts(mainFunc.body.stmts);
    }

    return { errors: errors, funcMap: funcMap, isEmptySkeleton: isEmptySkeleton };
  }

  function isBoilerplateExpr(expr) {
    if (!expr || expr.kind !== 'Call') return false;
    var c = expr.callee;
    if (c.kind === 'QualifiedIdent' && c.name === 'sync_with_stdio') return true;
    if (c.kind === 'Ident' && c.name === 'sync_with_stdio') return true;
    if (c.kind === 'Member' && c.property === 'tie') return true;
    return false;
  }

  function checkIsSkeletonStmts(stmts) {
    for (var i = 0; i < stmts.length; i++) {
      var s = stmts[i];
      if (s.kind === 'Empty') continue;
      if (s.kind === 'Return') {
        if (!s.expr || (s.expr.kind === 'Literal' && s.expr.value === 0n)) continue;
        return false;
      }
      if (s.kind === 'ExprStmt' && isBoilerplateExpr(s.expr)) continue;
      return false;
    }
    return true;
  }

  function compileSource(sourceCode) {
    var str = String(sourceCode || '');
    if (!str.trim()) {
      return {
        ok: false,
        isEmpty: true,
        isEmptySkeleton: true,
        errors: [{ line: 1, message: '代码还是空的哦，请先写出 int main() 主函数和解题代码' }],
        ast: null,
        funcMap: null
      };
    }
    var lexRes = tokenize(str);
    if (lexRes.errors.length > 0) {
      return {
        ok: false,
        isEmpty: false,
        isEmptySkeleton: false,
        errors: lexRes.errors,
        ast: null,
        funcMap: null
      };
    }
    var ast;
    try {
      ast = parseProgram(lexRes.tokens);
    } catch (e) {
      if (e && e.name === 'CompileError') {
        return {
          ok: false,
          isEmpty: false,
          isEmptySkeleton: false,
          errors: [{ line: e.line || 1, message: e.message }],
          ast: null,
          funcMap: null
        };
      }
      throw e;
    }
    var sem = analyzeProgram(ast);
    if (sem.errors.length > 0) {
      return {
        ok: false,
        isEmpty: false,
        isEmptySkeleton: false,
        errors: sem.errors,
        ast: null,
        funcMap: null
      };
    }
    return {
      ok: true,
      isEmpty: false,
      isEmptySkeleton: sem.isEmptySkeleton,
      errors: [],
      ast: ast,
      funcMap: sem.funcMap
    };
  }

  // ============================================================================
  // 5. C++ Typed Value System & Exact Numeric Arithmetic
  // ============================================================================

  var MAX_ARRAY_ELEMENTS = 2000000;

  function isFloatType(t) {
    return t === 'double' || t === 'float';
  }

  function isIntegralType(t) {
    return t === 'int' || t === 'uint' || t === 'll' || t === 'ull' ||
           t === 'short' || t === 'char' || t === 'bool';
  }

  function sizeofType(t) {
    switch (t) {
      case 'bool':
      case 'char': return 1;
      case 'short': return 2;
      case 'int':
      case 'uint':
      case 'float': return 4;
      case 'll':
      case 'ull':
      case 'double': return 8;
      default: return 8;
    }
  }

  function wrapInt(bigVal, targetType) {
    switch (targetType) {
      case 'bool': return bigVal !== 0n ? 1n : 0n;
      case 'char': return BigInt.asIntN(8, bigVal);
      case 'short': return BigInt.asIntN(16, bigVal);
      case 'int': return BigInt.asIntN(32, bigVal);
      case 'uint': return BigInt.asUintN(32, bigVal);
      case 'll': return BigInt.asIntN(64, bigVal);
      case 'ull': return BigInt.asUintN(64, bigVal);
      default: return BigInt.asIntN(64, bigVal);
    }
  }

  function defaultVal(type) {
    if (type === 'string') return { type: 'string', val: '' };
    if (isFloatType(type)) return { type: type, val: 0.0 };
    if (isIntegralType(type)) return { type: type, val: 0n };
    return { type: 'int', val: 0n };
  }

  function cloneVal(v) {
    if (!v) return { type: 'int', val: 0n };
    if (v.type === 'array' || v.type === 'istream' || v.type === 'ostream' ||
        v.type === 'ptr' || v.type === 'addr' || v.type === 'manip' ||
        v.type === 'func' || v.type === 'strIter') {
      return v;
    }
    return { type: v.type, val: v.val };
  }

  function toNumber(v) {
    if (isFloatType(v.type)) return v.val;
    if (isIntegralType(v.type)) return Number(v.val);
    if (v.type === 'istream') return v.stream.fail ? 0 : 1;
    return 0;
  }

  function toBigInt(v, line) {
    if (isIntegralType(v.type)) return v.val;
    if (isFloatType(v.type)) {
      if (!Number.isFinite(v.val)) return 0n;
      return BigInt(Math.trunc(v.val));
    }
    if (v.type === 'istream') return v.stream.fail ? 0n : 1n;
    throw new RuntimeError(line, '无法将该类型转换为整数');
  }

  function toBool(v) {
    if (v.type === 'istream') return !v.stream.fail;
    if (v.type === 'ostream') return true;
    if (isFloatType(v.type)) return v.val !== 0 && !Number.isNaN(v.val);
    if (isIntegralType(v.type)) return v.val !== 0n;
    if (v.type === 'ptr' || v.type === 'addr') return true;
    return Boolean(v.val);
  }

  function castValue(v, targetType, line) {
    if (targetType === 'auto') return cloneVal(v);
    if (targetType === 'void') return { type: 'void', val: 0 };
    if (targetType === 'string') {
      if (v.type === 'string') return { type: 'string', val: v.val };
      if (v.type === 'array' && v.arr.elemType === 'char') {
        return { type: 'string', val: v.arr.readCString() };
      }
      if (v.type === 'char') {
        return { type: 'string', val: String.fromCharCode(Number(BigInt.asUintN(8, v.val))) };
      }
      throw new RuntimeError(line, '不能把数字直接赋值给 string 字符串变量（请使用字符串双引号或 to_string）');
    }
    if (targetType === 'bool') {
      return { type: 'bool', val: toBool(v) ? 1n : 0n };
    }
    if (isFloatType(targetType)) {
      return { type: targetType, val: toNumber(v) };
    }
    if (isIntegralType(targetType)) {
      var bi = toBigInt(v, line);
      return { type: targetType, val: wrapInt(bi, targetType) };
    }
    return cloneVal(v);
  }

  function promoteIntegral(t) {
    if (t === 'bool' || t === 'char' || t === 'short') return 'int';
    return t;
  }

  function commonNumericType(t1, t2) {
    if (t1 === 'double' || t2 === 'double') return 'double';
    if (t1 === 'float' || t2 === 'float') return 'float';
    var p1 = promoteIntegral(t1);
    var p2 = promoteIntegral(t2);
    if (p1 === 'ull' || p2 === 'ull') return 'ull';
    if (p1 === 'll' || p2 === 'll') return 'll';
    if (p1 === 'uint' || p2 === 'uint') return 'uint';
    return 'int';
  }

  // ---- Typed Multi-Dimensional Array Container ----

  function CppArray(elemType, dims, line, totalTracker) {
    var size = dims[0];
    if (size < 0 || size > MAX_ARRAY_ELEMENTS) {
      throw new RuntimeError(line, '数组长度不合法或过大（大小：' + size + '）');
    }
    totalTracker.count += (dims.length === 1 ? size : 1);
    if (totalTracker.count > MAX_ARRAY_ELEMENTS) {
      throw new RuntimeError(line, '程序开辟的数组总元素超过了内存上限');
    }

    this.elemType = elemType;
    this.dims = dims;
    this.size = size;

    if (dims.length > 1) {
      this.kind = 'nested';
      this.subDims = dims.slice(1);
      this.data = new Array(size);
      for (var i = 0; i < size; i++) {
        this.data[i] = new CppArray(elemType, this.subDims, line, totalTracker);
      }
    } else if (elemType === 'string') {
      this.kind = 'string';
      this.data = new Array(size);
      for (var s = 0; s < size; s++) this.data[s] = { type: 'string', val: '' };
    } else if (isFloatType(elemType)) {
      this.kind = 'float';
      this.buf = new Float64Array(size);
    } else {
      this.kind = 'int';
      this.buf = new BigInt64Array(size);
    }
  }

  CppArray.prototype.totalBytes = function () {
    var totalElems = 1;
    for (var i = 0; i < this.dims.length; i++) totalElems *= this.dims[i];
    return totalElems * sizeofType(this.elemType);
  };

  CppArray.prototype.checkIndex = function (idx, line) {
    if (idx < 0 || idx >= this.size) {
      throw new RuntimeError(
        line,
        '运行时错误：数组下标越界（访问了下标 ' + idx + '，但数组有效下标范围是 0 ~ ' + (this.size - 1) + '）'
      );
    }
  };

  CppArray.prototype.getElemVal = function (idx, line) {
    this.checkIndex(idx, line);
    if (this.kind === 'nested') {
      return { type: 'array', arr: this.data[idx] };
    }
    if (this.kind === 'string') {
      return cloneVal(this.data[idx]);
    }
    if (this.kind === 'float') {
      return { type: this.elemType, val: this.buf[idx] };
    }
    return { type: this.elemType, val: wrapInt(this.buf[idx], this.elemType) };
  };

  CppArray.prototype.getElemRef = function (idx, line) {
    var self = this;
    self.checkIndex(idx, line);
    if (self.kind === 'nested') {
      var subArr = self.data[idx];
      return {
        type: 'array',
        get: function () { return { type: 'array', arr: subArr }; },
        set: function () { throw new RuntimeError(line, '不能直接对整个子数组赋值'); }
      };
    }
    if (self.kind === 'string') {
      return {
        type: 'string',
        cell: self.data[idx],
        get: function () { return self.data[idx]; },
        set: function (v) { self.data[idx].val = castValue(v, 'string', line).val; }
      };
    }
    if (self.kind === 'float') {
      return {
        type: self.elemType,
        get: function () { return { type: self.elemType, val: self.buf[idx] }; },
        set: function (v) { self.buf[idx] = castValue(v, self.elemType, line).val; }
      };
    }
    return {
      type: self.elemType,
      get: function () { return { type: self.elemType, val: wrapInt(self.buf[idx], self.elemType) }; },
      set: function (v) { self.buf[idx] = BigInt.asIntN(64, castValue(v, self.elemType, line).val); }
    };
  };

  CppArray.prototype.writeCString = function (str, line) {
    if (str.length >= this.size) {
      throw new RuntimeError(line, '读入的字符串长度（' + str.length + '）超过了字符数组容量（' + this.size + '）');
    }
    for (var i = 0; i < str.length; i++) {
      this.buf[i] = BigInt.asIntN(8, BigInt(str.charCodeAt(i)));
    }
    this.buf[str.length] = 0n;
  };

  CppArray.prototype.readCString = function (startOffset) {
    var out = '';
    for (var i = startOffset || 0; i < this.size; i++) {
      var code = Number(BigInt.asUintN(8, this.buf[i]));
      if (code === 0) break;
      out += String.fromCharCode(code);
    }
    return out;
  };

  CppArray.prototype.fillMemset = function (byteVal) {
    var b = Number(byteVal) & 0xff;
    if (this.kind === 'nested') {
      for (var i = 0; i < this.size; i++) this.data[i].fillMemset(b);
      return;
    }
    if (this.kind === 'float') {
      if (b === 0) this.buf.fill(0);
      return;
    }
    if (this.kind === 'int') {
      var w = sizeofType(this.elemType);
      var pattern = 0n;
      for (var k = 0; k < w; k++) {
        pattern = (pattern << 8n) | BigInt(b);
      }
      var wrapped = BigInt.asIntN(64, wrapInt(pattern, this.elemType));
      this.buf.fill(wrapped);
    }
  };

  // ============================================================================
  // 6. Dual I/O Engine (StdinBuffer, cin, cout, getline, scanf, printf)
  // ============================================================================

  function StdinBuffer(inputStr) {
    this.input = String(inputStr === undefined || inputStr === null ? '' : inputStr);
    this.pos = 0;
    this.fail = false;
    this.eof = this.input.length === 0;
  }

  function isSpaceChar(ch) {
    return ch === ' ' || ch === '\n' || ch === '\r' || ch === '\t' || ch === '\v' || ch === '\f';
  }

  StdinBuffer.prototype.skipSpaces = function () {
    while (this.pos < this.input.length && isSpaceChar(this.input[this.pos])) {
      this.pos++;
    }
    if (this.pos >= this.input.length) this.eof = true;
  };

  StdinBuffer.prototype.getCharRaw = function () {
    if (this.pos >= this.input.length) {
      this.eof = true;
      return -1;
    }
    return this.input.charCodeAt(this.pos++);
  };

  StdinBuffer.prototype.readIntoRef = function (ref, line) {
    if (this.fail) return false;
    var targetType = ref.type;

    if (targetType === 'char') {
      this.skipSpaces();
      if (this.pos >= this.input.length) {
        this.eof = true;
        this.fail = true;
        return false;
      }
      var chCode = this.input.charCodeAt(this.pos++);
      ref.set({ type: 'char', val: BigInt.asIntN(8, BigInt(chCode)) });
      return true;
    }

    if (targetType === 'string' || targetType === 'array') {
      this.skipSpaces();
      if (this.pos >= this.input.length) {
        this.eof = true;
        this.fail = true;
        return false;
      }
      var start = this.pos;
      while (this.pos < this.input.length && !isSpaceChar(this.input[this.pos])) {
        this.pos++;
      }
      var word = this.input.slice(start, this.pos);
      if (targetType === 'array') {
        var arrObj = ref.get().arr;
        if (arrObj.elemType !== 'char') {
          throw new RuntimeError(line, 'cin >> 不能直接读入整个数值数组，请加上下标如 cin >> a[i]');
        }
        arrObj.writeCString(word, line);
      } else {
        ref.set({ type: 'string', val: word });
      }
      return true;
    }

    if (isFloatType(targetType)) {
      this.skipSpaces();
      if (this.pos >= this.input.length) {
        this.eof = true;
        this.fail = true;
        return false;
      }
      var restF = this.input.slice(this.pos);
      var mf = restF.match(/^[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?/);
      if (!mf || !mf[0]) {
        this.fail = true;
        return false;
      }
      this.pos += mf[0].length;
      ref.set({ type: targetType, val: parseFloat(mf[0]) });
      return true;
    }

    if (isIntegralType(targetType)) {
      this.skipSpaces();
      if (this.pos >= this.input.length) {
        this.eof = true;
        this.fail = true;
        return false;
      }
      var p = this.pos;
      var sign = '';
      if (this.input[p] === '+' || this.input[p] === '-') {
        sign = this.input[p++];
      }
      var dStart = p;
      while (p < this.input.length && this.input[p] >= '0' && this.input[p] <= '9') {
        p++;
      }
      if (p === dStart) {
        this.fail = true;
        return false;
      }
      var intStr = sign + this.input.slice(dStart, p);
      this.pos = p;
      var bigV = BigInt(intStr);
      if (targetType === 'bool') {
        ref.set({ type: 'bool', val: bigV !== 0n ? 1n : 0n });
      } else {
        ref.set({ type: targetType, val: wrapInt(bigV, targetType) });
      }
      return true;
    }

    throw new RuntimeError(line, 'cin >> 不支持读入该类型');
  };

  StdinBuffer.prototype.readLine = function (delimChar) {
    if (this.fail) return null;
    if (this.pos >= this.input.length) {
      this.eof = true;
      this.fail = true;
      return null;
    }
    var delim = delimChar || '\n';
    var start = this.pos;
    while (this.pos < this.input.length && this.input[this.pos] !== delim) {
      this.pos++;
    }
    var lineStr = this.input.slice(start, this.pos);
    if (delim === '\n' && lineStr.endsWith('\r')) {
      lineStr = lineStr.slice(0, -1);
    }
    if (this.pos < this.input.length && this.input[this.pos] === delim) {
      this.pos++;
    } else {
      this.eof = true;
    }
    return lineStr;
  };

  // ---- Floating-Point Formatting (C++ cout default/%g vs fixed/%f) ----

  function formatExp2Digit(expStr) {
    // Ensure exponent has at least 2 digits like e+06 or e-05 (matching C++ printf/cout)
    return expStr.replace(/([eE][+-])(\d)$/, '$10$2');
  }

  function formatFloatGeneral(num, precision) {
    if (Number.isNaN(num)) return 'nan';
    if (!Number.isFinite(num)) return num < 0 ? '-inf' : 'inf';
    var p = Math.max(1, precision === undefined ? 6 : precision);
    if (num === 0) return '0';
    var absVal = Math.abs(num);
    var signStr = num < 0 ? '-' : '';
    var expStr = absVal.toExponential(p - 1);
    var parts = expStr.split('e');
    var mantissa = parts[0];
    var exp = parseInt(parts[1], 10);

    if (exp >= -4 && exp < p) {
      var decimals = Math.max(0, p - 1 - exp);
      var fixedStr = absVal.toFixed(decimals);
      if (fixedStr.indexOf('.') !== -1) {
        fixedStr = fixedStr.replace(/0+$/, '').replace(/\.$/, '');
      }
      return signStr + fixedStr;
    } else {
      var cleanMantissa = mantissa;
      if (cleanMantissa.indexOf('.') !== -1) {
        cleanMantissa = cleanMantissa.replace(/0+$/, '').replace(/\.$/, '');
      }
      var eSign = exp >= 0 ? '+' : '-';
      var absExp = Math.abs(exp);
      var eDigits = absExp < 10 ? '0' + absExp : String(absExp);
      return signStr + cleanMantissa + 'e' + eSign + eDigits;
    }
  }

  function formatFloatFixed(num, precision) {
    if (Number.isNaN(num)) return 'nan';
    if (!Number.isFinite(num)) return num < 0 ? '-inf' : 'inf';
    var p = Math.max(0, Math.min(100, precision === undefined ? 6 : precision));
    var v = Object.is(num, -0) ? 0 : num;
    return v.toFixed(p);
  }

  function applyFieldWidth(text, width, fillChar, leftAlign, zeroPadNumeric) {
    if (!width || text.length >= width) return text;
    var padLen = width - text.length;
    var pad = (fillChar || ' ').repeat(padLen);
    if (leftAlign) return text + pad;
    if (zeroPadNumeric && (text[0] === '-' || text[0] === '+' || text[0] === ' ')) {
      return text[0] + '0'.repeat(padLen) + text.slice(1);
    }
    return pad + text;
  }

  function formatCoutValue(coutState, v) {
    if (v.type === 'manip') {
      switch (v.kind) {
        case 'endl':
          coutState.buf += '\n';
          return;
        case 'flush':
          return;
        case 'fixed':
          coutState.floatMode = 'fixed';
          return;
        case 'scientific':
          coutState.floatMode = 'scientific';
          return;
        case 'defaultfloat':
          coutState.floatMode = 'general';
          return;
        case 'left':
          coutState.leftAlign = true;
          return;
        case 'right':
          coutState.leftAlign = false;
          return;
        case 'boolalpha':
          coutState.boolalpha = true;
          return;
        case 'noboolalpha':
          coutState.boolalpha = false;
          return;
        case 'setprecision':
          coutState.precision = Math.max(0, v.arg);
          return;
        case 'setw':
          coutState.width = Math.max(0, v.arg);
          return;
        case 'setfill':
          coutState.fillChar = v.arg || ' ';
          return;
      }
      return;
    }

    var str = '';
    if (v.type === 'bool') {
      str = coutState.boolalpha ? (v.val !== 0n ? 'true' : 'false') : (v.val !== 0n ? '1' : '0');
    } else if (v.type === 'char') {
      str = String.fromCharCode(Number(BigInt.asUintN(8, v.val)));
    } else if (v.type === 'string') {
      str = v.val;
    } else if (v.type === 'array' && v.arr.elemType === 'char') {
      str = v.arr.readCString(0);
    } else if (v.type === 'ptr' && v.arr && v.arr.elemType === 'char') {
      str = v.arr.readCString(v.offset);
    } else if (isIntegralType(v.type)) {
      str = v.val.toString();
    } else if (isFloatType(v.type)) {
      if (coutState.floatMode === 'fixed') {
        str = formatFloatFixed(v.val, coutState.precision);
      } else if (coutState.floatMode === 'scientific') {
        str = formatExp2Digit(v.val.toExponential(Math.max(0, coutState.precision)));
      } else {
        str = formatFloatGeneral(v.val, coutState.precision);
      }
    } else {
      str = String(v.val);
    }

    if (coutState.width > 0) {
      str = applyFieldWidth(str, coutState.width, coutState.fillChar, coutState.leftAlign, false);
      coutState.width = 0; // C++ setw resets to 0 after each item
    }
    coutState.buf += str;
  }

  // ---- printf & scanf ----

  function execPrintf(fmt, args, line) {
    var out = '';
    var ai = 0;
    var i = 0;
    var n = fmt.length;

    while (i < n) {
      if (fmt[i] !== '%') {
        out += fmt[i++];
        continue;
      }
      i++; // skip '%'
      if (i < n && fmt[i] === '%') {
        out += '%';
        i++;
        continue;
      }

      // Flags
      var leftAlign = false;
      var plusSign = false;
      var spaceSign = false;
      var zeroPad = false;
      while (i < n && '-+ 0#'.indexOf(fmt[i]) !== -1) {
        if (fmt[i] === '-') leftAlign = true;
        else if (fmt[i] === '+') plusSign = true;
        else if (fmt[i] === ' ') spaceSign = true;
        else if (fmt[i] === '0') zeroPad = true;
        i++;
      }

      // Width
      var width = 0;
      if (i < n && fmt[i] === '*') {
        i++;
        if (ai >= args.length) throw new RuntimeError(line, 'printf 参数个数不足（缺少宽度参数）');
        width = Number(toBigInt(args[ai++], line));
        if (width < 0) { leftAlign = true; width = -width; }
      } else {
        var wStr = '';
        while (i < n && fmt[i] >= '0' && fmt[i] <= '9') wStr += fmt[i++];
        if (wStr) width = parseInt(wStr, 10);
      }

      // Precision
      var precision = null;
      if (i < n && fmt[i] === '.') {
        i++;
        if (i < n && fmt[i] === '*') {
          i++;
          if (ai >= args.length) throw new RuntimeError(line, 'printf 参数个数不足（缺少精度参数）');
          precision = Number(toBigInt(args[ai++], line));
        } else {
          var pStr = '';
          while (i < n && fmt[i] >= '0' && fmt[i] <= '9') pStr += fmt[i++];
          precision = pStr ? parseInt(pStr, 10) : 0;
        }
      }

      // Length modifier
      var lenMod = '';
      if (fmt.slice(i, i + 2) === 'll' || fmt.slice(i, i + 2) === 'hh') {
        lenMod = fmt.slice(i, i + 2);
        i += 2;
      } else if (i < n && 'hlLz'.indexOf(fmt[i]) !== -1) {
        lenMod = fmt[i++];
      }

      if (i >= n) {
        throw new RuntimeError(line, 'printf 格式字符串末尾的 % 不完整');
      }
      var spec = fmt[i++];
      if (ai >= args.length) {
        throw new RuntimeError(line, 'printf 格式符 %' + lenMod + spec + ' 缺少对应的输出变量参数');
      }
      var arg = args[ai++];
      var chunk = '';
      var isNumeric = false;

      if (spec === 'd' || spec === 'i') {
        isNumeric = true;
        var bi = toBigInt(arg, line);
        var sVal = (lenMod === 'll' || lenMod === 'l' || lenMod === 'z')
          ? BigInt.asIntN(64, bi)
          : BigInt.asIntN(32, bi);
        var numBody = (sVal < 0n ? -sVal : sVal).toString();
        if (precision !== null && numBody.length < precision) {
          numBody = '0'.repeat(precision - numBody.length) + numBody;
        }
        var prefix = sVal < 0n ? '-' : (plusSign ? '+' : (spaceSign ? ' ' : ''));
        chunk = prefix + numBody;
      } else if (spec === 'u' || spec === 'x' || spec === 'X' || spec === 'o') {
        isNumeric = true;
        var bu = toBigInt(arg, line);
        var uVal = (lenMod === 'll' || lenMod === 'l' || lenMod === 'z')
          ? BigInt.asUintN(64, bu)
          : BigInt.asUintN(32, bu);
        var base = spec === 'o' ? 8 : (spec === 'u' ? 10 : 16);
        chunk = uVal.toString(base);
        if (spec === 'X') chunk = chunk.toUpperCase();
        if (precision !== null && chunk.length < precision) {
          chunk = '0'.repeat(precision - chunk.length) + chunk;
        }
      } else if (spec === 'f' || spec === 'F') {
        isNumeric = true;
        var fn = toNumber(arg);
        var fp = precision !== null ? precision : 6;
        chunk = formatFloatFixed(fn, fp);
        if (fn >= 0 && !Number.isNaN(fn)) {
          if (plusSign) chunk = '+' + chunk;
          else if (spaceSign) chunk = ' ' + chunk;
        }
        if (spec === 'F') chunk = chunk.toUpperCase();
      } else if (spec === 'e' || spec === 'E') {
        isNumeric = true;
        var en = toNumber(arg);
        var ep = precision !== null ? precision : 6;
        chunk = Number.isFinite(en) ? formatExp2Digit(en.toExponential(Math.max(0, ep))) : formatFloatFixed(en, 0);
        if (en >= 0 && !Number.isNaN(en)) {
          if (plusSign) chunk = '+' + chunk;
          else if (spaceSign) chunk = ' ' + chunk;
        }
        if (spec === 'E') chunk = chunk.toUpperCase();
      } else if (spec === 'g' || spec === 'G') {
        isNumeric = true;
        var gn = toNumber(arg);
        var gp = precision !== null ? Math.max(1, precision) : 6;
        chunk = formatFloatGeneral(gn, gp);
        if (gn >= 0 && !Number.isNaN(gn)) {
          if (plusSign) chunk = '+' + chunk;
          else if (spaceSign) chunk = ' ' + chunk;
        }
        if (spec === 'G') chunk = chunk.toUpperCase();
      } else if (spec === 'c') {
        var cc = Number(BigInt.asUintN(8, toBigInt(arg, line)));
        chunk = String.fromCharCode(cc);
      } else if (spec === 's') {
        if (arg.type === 'string') chunk = arg.val;
        else if (arg.type === 'array' && arg.arr.elemType === 'char') chunk = arg.arr.readCString(0);
        else if (arg.type === 'ptr' && arg.arr && arg.arr.elemType === 'char') chunk = arg.arr.readCString(arg.offset);
        else throw new RuntimeError(line, 'printf 的 %s 需要传入字符串或字符数组');
        if (precision !== null && precision >= 0 && chunk.length > precision) {
          chunk = chunk.slice(0, precision);
        }
      } else {
        chunk = '%' + spec;
      }

      if (width > 0) {
        var useZero = zeroPad && !leftAlign && isNumeric && !(precision !== null && 'diuxXo'.indexOf(spec) !== -1);
        chunk = applyFieldWidth(chunk, width, useZero ? '0' : ' ', leftAlign, useZero);
      }
      out += chunk;
    }
    return out;
  }

  function execScanf(stdin, fmt, args, line) {
    var assigned = 0;
    var anyAttempted = false;
    var ai = 0;
    var i = 0;
    var n = fmt.length;

    while (i < n) {
      var fc = fmt[i];
      if (isSpaceChar(fc)) {
        while (i < n && isSpaceChar(fmt[i])) i++;
        stdin.skipSpaces();
        continue;
      }
      if (fc !== '%') {
        if (stdin.pos >= stdin.input.length || stdin.input[stdin.pos] !== fc) {
          break;
        }
        stdin.pos++;
        i++;
        continue;
      }
      i++; // skip '%'
      if (i < n && fmt[i] === '%') {
        if (stdin.pos >= stdin.input.length || stdin.input[stdin.pos] !== '%') break;
        stdin.pos++;
        i++;
        continue;
      }

      var suppress = false;
      if (i < n && fmt[i] === '*') {
        suppress = true;
        i++;
      }

      var maxWidth = 0;
      var wStr = '';
      while (i < n && fmt[i] >= '0' && fmt[i] <= '9') wStr += fmt[i++];
      if (wStr) maxWidth = parseInt(wStr, 10);

      if (fmt.slice(i, i + 2) === 'll' || fmt.slice(i, i + 2) === 'hh') {
        i += 2;
      } else if (i < n && 'hlLz'.indexOf(fmt[i]) !== -1) {
        i++;
      }

      if (i >= n) break;
      var spec = fmt[i++];
      anyAttempted = true;

      var targetRef = null;
      var targetCharArr = null;
      var targetCharOffset = 0;
      if (!suppress) {
        if (ai >= args.length) {
          throw new RuntimeError(line, 'scanf 格式符 %' + spec + ' 缺少对应的接收变量参数');
        }
        var arg = args[ai++];
        if (arg.type === 'addr' && arg.ref) {
          if (arg.ref.type === 'array' && arg.ref.get().arr.elemType === 'char') {
            targetCharArr = arg.ref.get().arr;
          } else {
            targetRef = arg.ref;
          }
        } else if (arg.type === 'array' && arg.arr.elemType === 'char') {
          targetCharArr = arg.arr;
        } else if (arg.type === 'ptr' && arg.arr) {
          if (spec === 's' && arg.arr.elemType === 'char') {
            targetCharArr = arg.arr;
            targetCharOffset = arg.offset;
          } else {
            targetRef = arg.arr.getElemRef(arg.offset, line);
          }
        } else {
          throw new RuntimeError(
            line,
            '第 ' + line + ' 行 scanf 读取变量时漏写了取地址符 &，请改成 &变量名（例如 scanf("%d", &a);）'
          );
        }
      }

      if (spec === 'c') {
        var countC = maxWidth > 0 ? maxWidth : 1;
        if (stdin.pos >= stdin.input.length) {
          stdin.eof = true;
          if (assigned === 0) return -1;
          break;
        }
        var chCode = stdin.input.charCodeAt(stdin.pos);
        stdin.pos += Math.min(countC, stdin.input.length - stdin.pos);
        if (!suppress) {
          if (targetRef) targetRef.set({ type: 'char', val: BigInt.asIntN(8, BigInt(chCode)) });
          else if (targetCharArr) targetCharArr.getElemRef(targetCharOffset, line).set({ type: 'char', val: BigInt.asIntN(8, BigInt(chCode)) });
          assigned++;
        }
      } else if (spec === 's') {
        stdin.skipSpaces();
        if (stdin.pos >= stdin.input.length) {
          stdin.eof = true;
          if (assigned === 0) return -1;
          break;
        }
        var startS = stdin.pos;
        while (stdin.pos < stdin.input.length && !isSpaceChar(stdin.input[stdin.pos])) {
          if (maxWidth > 0 && (stdin.pos - startS) >= maxWidth) break;
          stdin.pos++;
        }
        var strToken = stdin.input.slice(startS, stdin.pos);
        if (!suppress) {
          if (targetCharArr) {
            if (targetCharOffset + strToken.length >= targetCharArr.size) {
              throw new RuntimeError(line, 'scanf("%s") 读入的字符串超出了字符数组大小');
            }
            for (var k = 0; k < strToken.length; k++) {
              targetCharArr.buf[targetCharOffset + k] = BigInt.asIntN(8, BigInt(strToken.charCodeAt(k)));
            }
            targetCharArr.buf[targetCharOffset + strToken.length] = 0n;
          } else if (targetRef && targetRef.type === 'string') {
            targetRef.set({ type: 'string', val: strToken });
          } else {
            throw new RuntimeError(line, 'scanf("%s") 需要传入字符数组或 string');
          }
          assigned++;
        }
      } else if ('diuoxX'.indexOf(spec) !== -1) {
        stdin.skipSpaces();
        if (stdin.pos >= stdin.input.length) {
          stdin.eof = true;
          if (assigned === 0) return -1;
          break;
        }
        var sliceI = maxWidth > 0 ? stdin.input.slice(stdin.pos, stdin.pos + maxWidth) : stdin.input.slice(stdin.pos);
        var mi;
        var radix = 10;
        if (spec === 'x' || spec === 'X') {
          mi = sliceI.match(/^[+-]?(?:0[xX])?[0-9a-fA-F]+/);
          radix = 16;
        } else if (spec === 'o') {
          mi = sliceI.match(/^[+-]?[0-7]+/);
          radix = 8;
        } else {
          mi = sliceI.match(/^[+-]?[0-9]+/);
          radix = 10;
        }
        if (!mi || !mi[0]) break;
        stdin.pos += mi[0].length;
        if (!suppress && targetRef) {
          var rawToken = mi[0];
          var neg = false;
          if (rawToken[0] === '+' || rawToken[0] === '-') {
            neg = rawToken[0] === '-';
            rawToken = rawToken.slice(1);
          }
          if (radix === 16 && /^0[xX]/.test(rawToken)) rawToken = rawToken.slice(2);
          var prefixBase = radix === 16 ? '0x' : (radix === 8 ? '0o' : '');
          var parsedBig = BigInt(prefixBase + rawToken);
          if (neg) parsedBig = -parsedBig;
          targetRef.set({ type: targetRef.type, val: wrapInt(parsedBig, targetRef.type) });
          assigned++;
        }
      } else if ('feEgG'.indexOf(spec) !== -1) {
        stdin.skipSpaces();
        if (stdin.pos >= stdin.input.length) {
          stdin.eof = true;
          if (assigned === 0) return -1;
          break;
        }
        var sliceF = maxWidth > 0 ? stdin.input.slice(stdin.pos, stdin.pos + maxWidth) : stdin.input.slice(stdin.pos);
        var mf = sliceF.match(/^[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?/);
        if (!mf || !mf[0]) break;
        stdin.pos += mf[0].length;
        if (!suppress && targetRef) {
          targetRef.set({ type: 'double', val: parseFloat(mf[0]) });
          assigned++;
        }
      }
    }

    if (anyAttempted && assigned === 0 && stdin.pos >= stdin.input.length) {
      return -1; // EOF
    }
    return assigned;
  }

  // ============================================================================
  // 7. AST Interpreter & Built-in Library Runtime
  // ============================================================================

  function Env(parent) {
    this.parent = parent || null;
    this.vars = Object.create(null);
  }

  Env.prototype.define = function (name, entry) {
    this.vars[name] = entry;
  };

  Env.prototype.lookup = function (name) {
    var cur = this;
    while (cur) {
      if (Object.prototype.hasOwnProperty.call(cur.vars, name)) {
        return cur.vars[name];
      }
      cur = cur.parent;
    }
    return null;
  };

  function cppRound(x) {
    if (!Number.isFinite(x) || x === 0) return x;
    return x < 0 ? -Math.round(-x) : Math.round(x);
  }

  function executeCompiled(compiled, stdinString, options) {
    var opts = options || {};
    var maxSteps = (opts.maxSteps !== undefined && opts.maxSteps !== null) ? Number(opts.maxSteps) : 300000;
    var t0 = nowMs();

    var stdin = new StdinBuffer(stdinString);
    var coutState = {
      buf: '',
      floatMode: 'general',
      precision: 6,
      width: 0,
      fillChar: ' ',
      leftAlign: false,
      boolalpha: false
    };

    var cinVal = { type: 'istream', stream: stdin };
    var coutVal = { type: 'ostream', state: coutState };
    var steps = 0;
    var callDepth = 0;
    var arrayTracker = { count: 0 };

    function tick(line) {
      steps++;
      if (steps > maxSteps) {
        throw new TLEError(line, '运行步数超过上限，可能出现了死循环，请检查循环条件里的变量有没有变化');
      }
    }

    var globalEnv = new Env(null);

    // Pre-populate built-in objects & constants in globalEnv
    function defConst(name, type, val) {
      var cell = { type: type, val: val };
      globalEnv.define(name, {
        isRef: false,
        type: type,
        cell: cell,
        ref: {
          type: type,
          get: function () { return cell; },
          set: function () { throw new RuntimeError(null, '常量 ' + name + ' 不能被修改'); }
        }
      });
    }

    function defSpecial(name, obj) {
      globalEnv.define(name, {
        isRef: false,
        type: obj.type,
        cell: obj,
        ref: {
          type: obj.type,
          get: function () { return obj; },
          set: function () { throw new RuntimeError(null, name + ' 不能被修改'); }
        }
      });
    }

    defSpecial('cin', cinVal);
    defSpecial('cout', coutVal);
    defSpecial('cerr', coutVal);
    defSpecial('clog', coutVal);

    defSpecial('endl', { type: 'manip', kind: 'endl' });
    defSpecial('flush', { type: 'manip', kind: 'flush' });
    defSpecial('fixed', { type: 'manip', kind: 'fixed' });
    defSpecial('scientific', { type: 'manip', kind: 'scientific' });
    defSpecial('defaultfloat', { type: 'manip', kind: 'defaultfloat' });
    defSpecial('left', { type: 'manip', kind: 'left' });
    defSpecial('right', { type: 'manip', kind: 'right' });
    defSpecial('boolalpha', { type: 'manip', kind: 'boolalpha' });
    defSpecial('noboolalpha', { type: 'manip', kind: 'noboolalpha' });

    defConst('INT_MAX', 'int', 2147483647n);
    defConst('INT_MIN', 'int', -2147483648n);
    defConst('UINT_MAX', 'uint', 4294967295n);
    defConst('LLONG_MAX', 'll', 9223372036854775807n);
    defConst('LLONG_MIN', 'll', -9223372036854775808n);
    defConst('ULLONG_MAX', 'ull', 18446744073709551615n);
    defConst('SHRT_MAX', 'short', 32767n);
    defConst('SHRT_MIN', 'short', -32768n);
    defConst('CHAR_MAX', 'char', 127n);
    defConst('CHAR_MIN', 'char', -128n);
    defConst('EOF', 'int', -1n);
    defConst('M_PI', 'double', Math.PI);
    defConst('npos', 'ull', 18446744073709551615n);

    // ---- Expression Evaluation ----

    function evalLValue(node, env) {
      if (node.kind === 'Ident') {
        var entry = env.lookup(node.name);
        if (!entry) {
          throw new RuntimeError(node.line, '第 ' + node.line + ' 行使用了未定义的变量 "' + node.name + '"');
        }
        return entry.ref;
      }
      if (node.kind === 'QualifiedIdent') {
        var qEntry = globalEnv.lookup(node.name);
        if (qEntry) return qEntry.ref;
      }
      if (node.kind === 'Subscript') {
        var idxVal = evalExpr(node.index, env);
        var idx = Number(toBigInt(idxVal, node.line));
        // Array or Pointer or String
        if (node.target.kind === 'Ident' || node.target.kind === 'Subscript') {
          var baseVal = evalExpr(node.target, env);
          if (baseVal.type === 'array') {
            return baseVal.arr.getElemRef(idx, node.line);
          }
          if (baseVal.type === 'ptr' && baseVal.arr) {
            return baseVal.arr.getElemRef(baseVal.offset + idx, node.line);
          }
          if (baseVal.type === 'string') {
            var strRef = evalLValue(node.target, env);
            var curStr0 = strRef.get().val;
            if (idx < 0 || idx >= curStr0.length) {
              throw new RuntimeError(
                node.line,
                '运行时错误：字符串下标越界（访问了位置 ' + idx + '，但当前字符串长度是 ' + curStr0.length + '）'
              );
            }
            return {
              type: 'char',
              get: function () {
                var sNow = strRef.get().val;
                return { type: 'char', val: BigInt.asIntN(8, BigInt(sNow.charCodeAt(idx))) };
              },
              set: function (v) {
                var sNow = strRef.get().val;
                var code = Number(BigInt.asUintN(8, castValue(v, 'char', node.line).val));
                strRef.set({ type: 'string', val: sNow.slice(0, idx) + String.fromCharCode(code) + sNow.slice(idx + 1) });
              }
            };
          }
        }
        var tVal = evalExpr(node.target, env);
        if (tVal.type === 'array') return tVal.arr.getElemRef(idx, node.line);
        if (tVal.type === 'ptr' && tVal.arr) return tVal.arr.getElemRef(tVal.offset + idx, node.line);
        throw new RuntimeError(node.line, '下标运算符 [] 只能用于数组或 string 字符串');
      }
      if (node.kind === 'Unary' && node.op === '*') {
        var pVal = evalExpr(node.expr, env);
        if (pVal.type === 'addr' && pVal.ref) return pVal.ref;
        if (pVal.type === 'ptr' && pVal.arr) return pVal.arr.getElemRef(pVal.offset, node.line);
        throw new RuntimeError(node.line, '无法对非指针值解引用 *');
      }
      if (node.kind === 'PrefixUpdate') {
        var innerRef = evalLValue(node.expr, env);
        applyIncDec(innerRef, node.op === '++' ? 1 : -1, true, node.line);
        return innerRef;
      }
      throw new RuntimeError(node.line, '第 ' + node.line + ' 行赋值号左边不是可修改的变量');
    }

    function applyIncDec(ref, delta, isPrefix, line) {
      var oldVal = cloneVal(ref.get());
      if (isFloatType(oldVal.type)) {
        var nv = { type: oldVal.type, val: oldVal.val + delta };
        ref.set(nv);
        return isPrefix ? nv : oldVal;
      }
      if (isIntegralType(oldVal.type)) {
        var nbi = wrapInt(oldVal.val + BigInt(delta), oldVal.type);
        var ni = { type: oldVal.type, val: nbi };
        ref.set(ni);
        return isPrefix ? ni : oldVal;
      }
      if (oldVal.type === 'ptr') {
        oldVal.offset += delta;
        return oldVal;
      }
      throw new RuntimeError(line, '自增/自减运算符只能用于数值或指针变量');
    }

    function evalBinaryNumeric(op, lv, rv, line) {
      // String concatenation & relational comparison
      if (lv.type === 'string' || rv.type === 'string') {
        if (op === '+') {
          var ls = lv.type === 'string' ? lv.val
            : (lv.type === 'char' ? String.fromCharCode(Number(BigInt.asUintN(8, lv.val)))
              : (lv.type === 'array' && lv.arr.elemType === 'char' ? lv.arr.readCString(0) : null));
          var rs = rv.type === 'string' ? rv.val
            : (rv.type === 'char' ? String.fromCharCode(Number(BigInt.asUintN(8, rv.val)))
              : (rv.type === 'array' && rv.arr.elemType === 'char' ? rv.arr.readCString(0) : null));
          if (ls !== null && rs !== null) {
            return { type: 'string', val: ls + rs };
          }
          throw new RuntimeError(line, '不能直接用 + 把字符串和数字拼接，请先用 to_string(数字)');
        }
        var s1 = lv.type === 'string' ? lv.val : (lv.type === 'array' ? lv.arr.readCString(0) : String(lv.val));
        var s2 = rv.type === 'string' ? rv.val : (rv.type === 'array' ? rv.arr.readCString(0) : String(rv.val));
        if (op === '==') return { type: 'bool', val: s1 === s2 ? 1n : 0n };
        if (op === '!=') return { type: 'bool', val: s1 !== s2 ? 1n : 0n };
        if (op === '<') return { type: 'bool', val: s1 < s2 ? 1n : 0n };
        if (op === '<=') return { type: 'bool', val: s1 <= s2 ? 1n : 0n };
        if (op === '>') return { type: 'bool', val: s1 > s2 ? 1n : 0n };
        if (op === '>=') return { type: 'bool', val: s1 >= s2 ? 1n : 0n };
        throw new RuntimeError(line, '字符串不支持运算符 ' + op);
      }

      // Pointer arithmetic: arr + n, arr - n
      if ((lv.type === 'array' || lv.type === 'ptr') && (op === '+' || op === '-') && isIntegralType(rv.type)) {
        var baseArr = lv.type === 'array' ? lv.arr : lv.arr;
        var baseOff = lv.type === 'array' ? 0 : lv.offset;
        var delta = Number(rv.val) * (op === '+' ? 1 : -1);
        return { type: 'ptr', arr: baseArr, offset: baseOff + delta };
      }
      if (lv.type === 'istream' && (op === '==' || op === '!=')) {
        var lb = toBool(lv) ? 1n : 0n;
        var rb = toBool(rv) ? 1n : 0n;
        return { type: 'bool', val: (op === '==' ? lb === rb : lb !== rb) ? 1n : 0n };
      }

      var cType = commonNumericType(lv.type, rv.type);
      if (isFloatType(cType)) {
        var a = toNumber(lv);
        var b = toNumber(rv);
        switch (op) {
          case '+': return { type: cType, val: a + b };
          case '-': return { type: cType, val: a - b };
          case '*': return { type: cType, val: a * b };
          case '/': return { type: cType, val: a / b };
          case '%': throw new RuntimeError(line, '取余运算符 % 的两边必须都是整数，不能用于浮点数');
          case '==': return { type: 'bool', val: a === b ? 1n : 0n };
          case '!=': return { type: 'bool', val: a !== b ? 1n : 0n };
          case '<': return { type: 'bool', val: a < b ? 1n : 0n };
          case '<=': return { type: 'bool', val: a <= b ? 1n : 0n };
          case '>': return { type: 'bool', val: a > b ? 1n : 0n };
          case '>=': return { type: 'bool', val: a >= b ? 1n : 0n };
          default: throw new RuntimeError(line, '浮点数不支持位运算符 ' + op);
        }
      }

      var ai = wrapInt(toBigInt(lv, line), cType);
      var bi = wrapInt(toBigInt(rv, line), cType);
      switch (op) {
        case '+': return { type: cType, val: wrapInt(ai + bi, cType) };
        case '-': return { type: cType, val: wrapInt(ai - bi, cType) };
        case '*': return { type: cType, val: wrapInt(ai * bi, cType) };
        case '/':
          if (bi === 0n) {
            throw new RuntimeError(line, '运行时错误：发生了除以 0（除数不能为 0）');
          }
          return { type: cType, val: wrapInt(ai / bi, cType) };
        case '%':
          if (bi === 0n) {
            throw new RuntimeError(line, '运行时错误：发生了对 0 取余（% 右边的数不能为 0）');
          }
          return { type: cType, val: wrapInt(ai % bi, cType) };
        case '&': return { type: cType, val: wrapInt(ai & bi, cType) };
        case '|': return { type: cType, val: wrapInt(ai | bi, cType) };
        case '^': return { type: cType, val: wrapInt(ai ^ bi, cType) };
        case '==': return { type: 'bool', val: ai === bi ? 1n : 0n };
        case '!=': return { type: 'bool', val: ai !== bi ? 1n : 0n };
        case '<': return { type: 'bool', val: ai < bi ? 1n : 0n };
        case '<=': return { type: 'bool', val: ai <= bi ? 1n : 0n };
        case '>': return { type: 'bool', val: ai > bi ? 1n : 0n };
        case '>=': return { type: 'bool', val: ai >= bi ? 1n : 0n };
        default:
          throw new RuntimeError(line, '不支持的运算符 ' + op);
      }
    }

    function evalShift(op, lv, rv, line) {
      if (isFloatType(lv.type) || isFloatType(rv.type)) {
        throw new RuntimeError(line, '位移运算符 ' + op + ' 不能用于浮点数');
      }
      var resType = promoteIntegral(lv.type);
      var a = wrapInt(toBigInt(lv, line), resType);
      var b = toBigInt(rv, line);
      if (b < 0n) {
        throw new RuntimeError(line, '位移运算符 ' + op + ' 的移位位数不能为负数');
      }
      var mask = (resType === 'll' || resType === 'ull') ? 63n : 31n;
      var shiftAmt = b & mask;
      var out = op === '<<' ? (a << shiftAmt) : (a >> shiftAmt);
      return { type: resType, val: wrapInt(out, resType) };
    }

    function evalExpr(node, env) {
      tick(node.line);

      switch (node.kind) {
        case 'Literal':
          return { type: node.cppType, val: node.value };

        case 'Ident': {
          var entry = env.lookup(node.name);
          if (!entry) {
            if (compiled.funcMap[node.name] || BUILTIN_SYMBOLS.has(node.name)) {
              return { type: 'func', name: node.name };
            }
            throw new RuntimeError(node.line, '未定义的变量 "' + node.name + '"');
          }
          return cloneVal(entry.ref.get());
        }

        case 'QualifiedIdent': {
          var qName = node.name;
          if ((node.parts[0] === 'string' || node.parts[1] === 'string') && qName === 'npos') {
            return { type: 'ull', val: 18446744073709551615n };
          }
          var qEntry = globalEnv.lookup(qName);
          if (qEntry) return cloneVal(qEntry.ref.get());
          return { type: 'func', name: qName };
        }

        case 'Comma':
          evalExpr(node.left, env);
          return evalExpr(node.right, env);

        case 'Ternary': {
          var condVal = evalExpr(node.cond, env);
          var condTrue = toBool(condVal);
          var branch = condTrue ? evalExpr(node.thenExpr, env) : evalExpr(node.elseExpr, env);
          // Match C++ conditional operator numeric common-type promotion (e.g. x ? 1227 : 12.27 -> double)
          var otherType = inferQuickType(condTrue ? node.elseExpr : node.thenExpr, env);
          if (otherType && (isFloatType(branch.type) || isIntegralType(branch.type)) &&
              (isFloatType(otherType) || isIntegralType(otherType))) {
            var ct = commonNumericType(branch.type, otherType);
            return castValue(branch, ct, node.line);
          }
          return branch;
        }

        case 'Logical': {
          var lBool = toBool(evalExpr(node.left, env));
          if (node.op === '||') {
            if (lBool) return { type: 'bool', val: 1n };
            return { type: 'bool', val: toBool(evalExpr(node.right, env)) ? 1n : 0n };
          } else {
            if (!lBool) return { type: 'bool', val: 0n };
            return { type: 'bool', val: toBool(evalExpr(node.right, env)) ? 1n : 0n };
          }
        }

        case 'ShiftOrStream': {
          var lhs = evalExpr(node.left, env);
          if (node.op === '<<' && lhs.type === 'ostream') {
            var rhsOut = evalExpr(node.right, env);
            formatCoutValue(lhs.state, rhsOut);
            return lhs;
          }
          if (node.op === '>>' && lhs.type === 'istream') {
            var targetRef = evalLValue(node.right, env);
            lhs.stream.readIntoRef(targetRef, node.line);
            return lhs;
          }
          var rhsShift = evalExpr(node.right, env);
          return evalShift(node.op, lhs, rhsShift, node.line);
        }

        case 'Binary': {
          var lv = evalExpr(node.left, env);
          var rv = evalExpr(node.right, env);
          return evalBinaryNumeric(node.op, lv, rv, node.line);
        }

        case 'Assign': {
          var ref = evalLValue(node.target, env);
          var rVal = evalExpr(node.value, env);
          if (node.op === '=') {
            var assigned = castValue(rVal, ref.type, node.line);
            ref.set(assigned);
            return cloneVal(ref.get());
          }
          var curVal = ref.get();
          var baseOp = node.op.slice(0, -1); // '+', '-', '*', '/', '%', '<<', '>>', '&', '|', '^'
          var computed;
          if (baseOp === '<<' || baseOp === '>>') {
            computed = evalShift(baseOp, curVal, rVal, node.line);
          } else {
            computed = evalBinaryNumeric(baseOp, curVal, rVal, node.line);
          }
          var coerced = castValue(computed, ref.type, node.line);
          ref.set(coerced);
          return cloneVal(ref.get());
        }

        case 'PrefixUpdate': {
          var pRef = evalLValue(node.expr, env);
          return applyIncDec(pRef, node.op === '++' ? 1 : -1, true, node.line);
        }

        case 'PostfixUpdate': {
          var postRef = evalLValue(node.expr, env);
          return applyIncDec(postRef, node.op === '++' ? 1 : -1, false, node.line);
        }

        case 'Unary': {
          if (node.op === '&') {
            var addrRef = evalLValue(node.expr, env);
            return { type: 'addr', ref: addrRef };
          }
          if (node.op === '*') {
            var ptrV = evalExpr(node.expr, env);
            if (ptrV.type === 'addr' && ptrV.ref) return cloneVal(ptrV.ref.get());
            if (ptrV.type === 'ptr' && ptrV.arr) return ptrV.arr.getElemVal(ptrV.offset, node.line);
            throw new RuntimeError(node.line, '无法对非指针值进行 * 解引用');
          }
          var uv = evalExpr(node.expr, env);
          if (node.op === '!') {
            return { type: 'bool', val: toBool(uv) ? 0n : 1n };
          }
          if (node.op === '+') {
            if (isFloatType(uv.type)) return { type: uv.type, val: +uv.val };
            var pt = promoteIntegral(uv.type);
            return { type: pt, val: wrapInt(toBigInt(uv, node.line), pt) };
          }
          if (node.op === '-') {
            if (isFloatType(uv.type)) return { type: uv.type, val: -uv.val };
            var nt = promoteIntegral(uv.type);
            return { type: nt, val: wrapInt(-toBigInt(uv, node.line), nt) };
          }
          if (node.op === '~') {
            if (isFloatType(uv.type)) throw new RuntimeError(node.line, '按位取反 ~ 不能用于浮点数');
            var bt = promoteIntegral(uv.type);
            return { type: bt, val: wrapInt(~toBigInt(uv, node.line), bt) };
          }
          return uv;
        }

        case 'Cast':
          return castValue(evalExpr(node.expr, env), node.targetType, node.line);

        case 'FunctionalCast': {
          if (node.targetType === 'string') {
            if (node.args.length === 0) return { type: 'string', val: '' };
            if (node.args.length === 1) return castValue(evalExpr(node.args[0], env), 'string', node.line);
            if (node.args.length === 2) {
              var cnt = Number(toBigInt(evalExpr(node.args[0], env), node.line));
              var chV = castValue(evalExpr(node.args[1], env), 'char', node.line);
              var chS = String.fromCharCode(Number(BigInt.asUintN(8, chV.val)));
              return { type: 'string', val: chS.repeat(Math.max(0, cnt)) };
            }
          }
          if (node.args.length === 0) return defaultVal(node.targetType);
          return castValue(evalExpr(node.args[0], env), node.targetType, node.line);
        }

        case 'SizeofType':
          return { type: 'ull', val: BigInt(sizeofType(node.targetType)) };

        case 'SizeofExpr': {
          var sv = evalExpr(node.expr, env);
          if (sv.type === 'array') return { type: 'ull', val: BigInt(sv.arr.totalBytes()) };
          return { type: 'ull', val: BigInt(sizeofType(sv.type)) };
        }

        case 'Subscript': {
          var base = evalExpr(node.target, env);
          var idxV = evalExpr(node.index, env);
          var idxN = Number(toBigInt(idxV, node.line));
          if (base.type === 'array') {
            return base.arr.getElemVal(idxN, node.line);
          }
          if (base.type === 'ptr' && base.arr) {
            return base.arr.getElemVal(base.offset + idxN, node.line);
          }
          if (base.type === 'string') {
            if (idxN === base.val.length) return { type: 'char', val: 0n };
            if (idxN < 0 || idxN > base.val.length) {
              throw new RuntimeError(
                node.line,
                '运行时错误：字符串下标越界（访问了位置 ' + idxN + '，但字符串长度是 ' + base.val.length + '）'
              );
            }
            return { type: 'char', val: BigInt.asIntN(8, BigInt(base.val.charCodeAt(idxN))) };
          }
          throw new RuntimeError(node.line, '下标 [] 只能用于数组或 string 字符串');
        }

        case 'Call':
          return evalCall(node, env);
      }

      throw new RuntimeError(node.line, '不支持的表达式语法 ' + node.kind);
    }

    function inferQuickType(node, env) {
      if (!node) return null;
      if (node.kind === 'Literal') return node.cppType;
      if (node.kind === 'Cast' || node.kind === 'FunctionalCast') return node.targetType;
      if (node.kind === 'Ident' && env) {
        var ent = env.lookup(node.name);
        if (ent) return ent.type;
      }
      return null;
    }

    // ---- Member Method Calls & Built-in / User Function Calls ----

    function evalMemberCall(memberNode, argNodes, env, line) {
      var prop = memberNode.property;

      // Stream methods: cin.tie(...), cin.get(), cin.ignore(...), cin.eof(), cout.tie(...)
      var objVal;
      var objRef = null;
      try {
        objRef = evalLValue(memberNode.object, env);
        objVal = objRef.get();
      } catch (_) {
        objVal = evalExpr(memberNode.object, env);
      }

      if (objVal.type === 'istream') {
        if (prop === 'tie' || prop === 'sync_with_stdio') return { type: 'int', val: 0n };
        if (prop === 'eof') return { type: 'bool', val: objVal.stream.eof ? 1n : 0n };
        if (prop === 'fail') return { type: 'bool', val: objVal.stream.fail ? 1n : 0n };
        if (prop === 'good') return { type: 'bool', val: (!objVal.stream.fail && !objVal.stream.eof) ? 1n : 0n };
        if (prop === 'clear') { objVal.stream.fail = false; return { type: 'void', val: 0 }; }
        if (prop === 'get') {
          if (argNodes.length === 0) {
            var ch = objVal.stream.getCharRaw();
            return { type: 'int', val: BigInt(ch) };
          }
          var chRef = evalLValue(argNodes[0], env);
          var c2 = objVal.stream.getCharRaw();
          if (c2 === -1) { objVal.stream.fail = true; }
          else { chRef.set({ type: 'char', val: BigInt.asIntN(8, BigInt(c2)) }); }
          return objVal;
        }
        if (prop === 'ignore') {
          var maxIgn = argNodes.length >= 1 ? Number(toBigInt(evalExpr(argNodes[0], env), line)) : 1;
          var delimCode = argNodes.length >= 2 ? Number(toBigInt(evalExpr(argNodes[1], env), line)) : 10;
          for (var k = 0; k < maxIgn; k++) {
            var rc = objVal.stream.getCharRaw();
            if (rc === -1 || rc === delimCode) break;
          }
          return objVal;
        }
        if (prop === 'getline' && argNodes.length >= 2) {
          var arrV = evalExpr(argNodes[0], env);
          var lim = Number(toBigInt(evalExpr(argNodes[1], env), line));
          var sLine = objVal.stream.readLine('\n');
          if (sLine !== null && arrV.type === 'array' && arrV.arr.elemType === 'char') {
            arrV.arr.writeCString(sLine.slice(0, Math.max(0, lim - 1)), line);
          }
          return objVal;
        }
      }

      if (objVal.type === 'ostream') {
        if (prop === 'tie' || prop === 'flush') return objVal;
        if (prop === 'precision' && argNodes.length === 1) {
          objVal.state.precision = Number(toBigInt(evalExpr(argNodes[0], env), line));
          return { type: 'int', val: BigInt(objVal.state.precision) };
        }
        if (prop === 'put' && argNodes.length === 1) {
          var pc = castValue(evalExpr(argNodes[0], env), 'char', line);
          objVal.state.buf += String.fromCharCode(Number(BigInt.asUintN(8, pc.val)));
          return objVal;
        }
      }

      if (objVal.type === 'string') {
        var s = objVal.val;
        if (prop === 'length' || prop === 'size') {
          return { type: 'ull', val: BigInt(s.length) };
        }
        if (prop === 'empty') {
          return { type: 'bool', val: s.length === 0 ? 1n : 0n };
        }
        if (prop === 'c_str' || prop === 'data') {
          return { type: 'string', val: s };
        }
        if (prop === 'front') {
          if (!s.length) throw new RuntimeError(line, '对空字符串调用了 front()');
          return { type: 'char', val: BigInt.asIntN(8, BigInt(s.charCodeAt(0))) };
        }
        if (prop === 'back') {
          if (!s.length) throw new RuntimeError(line, '对空字符串调用了 back()');
          return { type: 'char', val: BigInt.asIntN(8, BigInt(s.charCodeAt(s.length - 1))) };
        }
        if (prop === 'at') {
          var atIdx = Number(toBigInt(evalExpr(argNodes[0], env), line));
          if (atIdx < 0 || atIdx >= s.length) throw new RuntimeError(line, 'string.at(' + atIdx + ') 下标越界');
          return { type: 'char', val: BigInt.asIntN(8, BigInt(s.charCodeAt(atIdx))) };
        }
        if (prop === 'substr') {
          var posArg = argNodes.length >= 1 ? Number(toBigInt(evalExpr(argNodes[0], env), line)) : 0;
          if (posArg < 0 || posArg > s.length) throw new RuntimeError(line, 'string.substr 起始位置越界');
          if (argNodes.length >= 2) {
            var lenArg = Number(toBigInt(evalExpr(argNodes[1], env), line));
            return { type: 'string', val: lenArg < 0 ? s.slice(posArg) : s.slice(posArg, posArg + lenArg) };
          }
          return { type: 'string', val: s.slice(posArg) };
        }
        if (prop === 'find') {
          var needleVal = evalExpr(argNodes[0], env);
          var needle = needleVal.type === 'char'
            ? String.fromCharCode(Number(BigInt.asUintN(8, needleVal.val)))
            : String(needleVal.val);
          var fromIdx = argNodes.length >= 2 ? Number(toBigInt(evalExpr(argNodes[1], env), line)) : 0;
          var foundIdx = s.indexOf(needle, fromIdx);
          return { type: 'ull', val: foundIdx === -1 ? 18446744073709551615n : BigInt(foundIdx) };
        }
        if (prop === 'rfind') {
          var rNeedleVal = evalExpr(argNodes[0], env);
          var rNeedle = rNeedleVal.type === 'char'
            ? String.fromCharCode(Number(BigInt.asUintN(8, rNeedleVal.val)))
            : String(rNeedleVal.val);
          var rFrom = argNodes.length >= 2 ? Number(toBigInt(evalExpr(argNodes[1], env), line)) : s.length;
          var rFound = s.lastIndexOf(rNeedle, rFrom);
          return { type: 'ull', val: rFound === -1 ? 18446744073709551615n : BigInt(rFound) };
        }
        if (prop === 'clear' && objRef) {
          objRef.set({ type: 'string', val: '' });
          return { type: 'void', val: 0 };
        }
        if (prop === 'push_back' && objRef) {
          var pbCh = castValue(evalExpr(argNodes[0], env), 'char', line);
          objRef.set({ type: 'string', val: s + String.fromCharCode(Number(BigInt.asUintN(8, pbCh.val))) });
          return { type: 'void', val: 0 };
        }
        if (prop === 'pop_back' && objRef) {
          if (!s.length) throw new RuntimeError(line, '对空字符串调用了 pop_back()');
          objRef.set({ type: 'string', val: s.slice(0, -1) });
          return { type: 'void', val: 0 };
        }
        if (prop === 'append' && objRef) {
          var appV = evalExpr(argNodes[0], env);
          objRef.set({ type: 'string', val: s + String(appV.val) });
          return objRef.get();
        }
        if (prop === 'erase' && objRef) {
          var erPos = argNodes.length >= 1 ? Number(toBigInt(evalExpr(argNodes[0], env), line)) : 0;
          var erLen = argNodes.length >= 2 ? Number(toBigInt(evalExpr(argNodes[1], env), line)) : s.length;
          objRef.set({ type: 'string', val: s.slice(0, erPos) + s.slice(erPos + erLen) });
          return objRef.get();
        }
        if (prop === 'insert' && objRef && argNodes.length >= 2) {
          var insPos = Number(toBigInt(evalExpr(argNodes[0], env), line));
          var insStr = String(evalExpr(argNodes[1], env).val);
          objRef.set({ type: 'string', val: s.slice(0, insPos) + insStr + s.slice(insPos) });
          return objRef.get();
        }
        if (prop === 'replace' && objRef && argNodes.length >= 3) {
          var repPos = Number(toBigInt(evalExpr(argNodes[0], env), line));
          var repLen = Number(toBigInt(evalExpr(argNodes[1], env), line));
          var repStr = String(evalExpr(argNodes[2], env).val);
          objRef.set({ type: 'string', val: s.slice(0, repPos) + repStr + s.slice(repPos + repLen) });
          return objRef.get();
        }
        if (prop === 'begin' && objRef) {
          return { type: 'strIter', ref: objRef, offset: 0 };
        }
        if (prop === 'end' && objRef) {
          return { type: 'strIter', ref: objRef, offset: s.length };
        }
      }

      throw new RuntimeError(line, '不支持的方法调用 .' + prop + '()');
    }

    function evalCall(node, env) {
      var line = node.line;
      if (node.callee.kind === 'Member') {
        return evalMemberCall(node.callee, node.args, env, line);
      }

      var fnName = null;
      if (node.callee.kind === 'Ident') {
        fnName = node.callee.name;
      } else if (node.callee.kind === 'QualifiedIdent') {
        fnName = node.callee.name;
      }

      // User-defined function takes priority if defined
      if (fnName && Object.prototype.hasOwnProperty.call(compiled.funcMap, fnName)) {
        return invokeUserFunction(compiled.funcMap[fnName], node.args, env, line);
      }

      // Built-in functions needing L-value references
      if (fnName === 'swap') {
        if (node.args.length !== 2) throw new RuntimeError(line, 'swap(a, b) 需要恰好 2 个参数');
        var r1 = evalLValue(node.args[0], env);
        var r2 = evalLValue(node.args[1], env);
        var tmp1 = cloneVal(r1.get());
        var tmp2 = cloneVal(r2.get());
        r1.set(tmp2);
        r2.set(tmp1);
        return { type: 'void', val: 0 };
      }

      if (fnName === 'getline') {
        if (node.args.length < 2) throw new RuntimeError(line, 'getline(cin, s) 需要至少 2 个参数');
        var streamVal = evalExpr(node.args[0], env);
        var strRef = evalLValue(node.args[1], env);
        var delim = '\n';
        if (node.args.length >= 3) {
          var dVal = castValue(evalExpr(node.args[2], env), 'char', line);
          delim = String.fromCharCode(Number(BigInt.asUintN(8, dVal.val)));
        }
        var lineText = streamVal.stream.readLine(delim);
        if (lineText !== null) {
          strRef.set({ type: 'string', val: lineText });
        }
        return streamVal;
      }

      // Evaluate arguments by value for standard built-in functions
      var args = [];
      for (var i = 0; i < node.args.length; i++) {
        args.push(evalExpr(node.args[i], env));
      }

      switch (fnName) {
        case 'sync_with_stdio':
          return { type: 'bool', val: 0n };

        case 'setprecision':
          return { type: 'manip', kind: 'setprecision', arg: Number(toBigInt(args[0], line)) };
        case 'setw':
          return { type: 'manip', kind: 'setw', arg: Number(toBigInt(args[0], line)) };
        case 'setfill': {
          var fc = args[0].type === 'char'
            ? String.fromCharCode(Number(BigInt.asUintN(8, args[0].val)))
            : String(args[0].val)[0] || ' ';
          return { type: 'manip', kind: 'setfill', arg: fc };
        }

        case 'printf': {
          if (args.length < 1) throw new RuntimeError(line, 'printf 缺少格式字符串参数');
          var fmtP = args[0].type === 'string' ? args[0].val : (args[0].type === 'array' ? args[0].arr.readCString(0) : String(args[0].val));
          var textP = execPrintf(fmtP, args.slice(1), line);
          coutState.buf += textP;
          return { type: 'int', val: BigInt(textP.length) };
        }

        case 'scanf': {
          if (args.length < 1) throw new RuntimeError(line, 'scanf 缺少格式字符串参数');
          var fmtS = args[0].type === 'string' ? args[0].val : (args[0].type === 'array' ? args[0].arr.readCString(0) : String(args[0].val));
          var cntS = execScanf(stdin, fmtS, args.slice(1), line);
          return { type: 'int', val: BigInt(cntS) };
        }

        case 'getchar': {
          var gc = stdin.getCharRaw();
          return { type: 'int', val: BigInt(gc) };
        }

        case 'putchar': {
          var pc = Number(BigInt.asUintN(8, toBigInt(args[0], line)));
          coutState.buf += String.fromCharCode(pc);
          return { type: 'int', val: BigInt(pc) };
        }

        case 'puts': {
          var ps = args[0].type === 'string' ? args[0].val : (args[0].type === 'array' ? args[0].arr.readCString(0) : String(args[0].val));
          coutState.buf += ps + '\n';
          return { type: 'int', val: 0n };
        }

        case 'abs': {
          var av = args[0];
          if (isFloatType(av.type)) return { type: av.type, val: Math.abs(av.val) };
          var abt = promoteIntegral(av.type);
          var abi = toBigInt(av, line);
          return { type: abt, val: wrapInt(abi < 0n ? -abi : abi, abt) };
        }

        case 'llabs':
        case 'labs': {
          var lbi = toBigInt(args[0], line);
          return { type: 'll', val: wrapInt(lbi < 0n ? -lbi : lbi, 'll') };
        }

        case 'fabs':
          return { type: 'double', val: Math.abs(toNumber(args[0])) };

        case 'min':
        case 'max': {
          var cmp = evalBinaryNumeric('<', args[0], args[1], line);
          var takeFirst = fnName === 'min' ? (cmp.val !== 0n) : (cmp.val === 0n);
          return cloneVal(takeFirst ? args[0] : args[1]);
        }

        case '__gcd':
        case 'gcd': {
          var ga = toBigInt(args[0], line);
          var gb = toBigInt(args[1], line);
          if (ga < 0n) ga = -ga;
          if (gb < 0n) gb = -gb;
          while (gb !== 0n) {
            var gt = ga % gb;
            ga = gb;
            gb = gt;
          }
          var gType = commonNumericType(args[0].type, args[1].type);
          return { type: gType, val: wrapInt(ga, gType) };
        }

        case 'pow':
          return { type: 'double', val: Math.pow(toNumber(args[0]), toNumber(args[1])) };
        case 'sqrt':
          return { type: 'double', val: Math.sqrt(toNumber(args[0])) };
        case 'cbrt':
          return { type: 'double', val: Math.cbrt(toNumber(args[0])) };
        case 'ceil':
          return { type: 'double', val: Math.ceil(toNumber(args[0])) };
        case 'floor':
          return { type: 'double', val: Math.floor(toNumber(args[0])) };
        case 'round':
          return { type: 'double', val: cppRound(toNumber(args[0])) };
        case 'trunc':
          return { type: 'double', val: Math.trunc(toNumber(args[0])) };
        case 'fmod':
          return { type: 'double', val: toNumber(args[0]) % toNumber(args[1]) };
        case 'hypot':
          return { type: 'double', val: Math.hypot(toNumber(args[0]), toNumber(args[1])) };
        case 'sin': return { type: 'double', val: Math.sin(toNumber(args[0])) };
        case 'cos': return { type: 'double', val: Math.cos(toNumber(args[0])) };
        case 'tan': return { type: 'double', val: Math.tan(toNumber(args[0])) };
        case 'asin': return { type: 'double', val: Math.asin(toNumber(args[0])) };
        case 'acos': return { type: 'double', val: Math.acos(toNumber(args[0])) };
        case 'atan': return { type: 'double', val: Math.atan(toNumber(args[0])) };
        case 'atan2': return { type: 'double', val: Math.atan2(toNumber(args[0]), toNumber(args[1])) };
        case 'log': return { type: 'double', val: Math.log(toNumber(args[0])) };
        case 'log10': return { type: 'double', val: Math.log10(toNumber(args[0])) };
        case 'log2': return { type: 'double', val: Math.log2(toNumber(args[0])) };
        case 'exp': return { type: 'double', val: Math.exp(toNumber(args[0])) };

        // <cctype>
        case 'isdigit': {
          var c1 = Number(BigInt.asUintN(8, toBigInt(args[0], line)));
          return { type: 'int', val: (c1 >= 48 && c1 <= 57) ? 1n : 0n };
        }
        case 'isalpha': {
          var c2 = Number(BigInt.asUintN(8, toBigInt(args[0], line)));
          return { type: 'int', val: ((c2 >= 65 && c2 <= 90) || (c2 >= 97 && c2 <= 122)) ? 1n : 0n };
        }
        case 'isalnum': {
          var c3 = Number(BigInt.asUintN(8, toBigInt(args[0], line)));
          var ok3 = (c3 >= 48 && c3 <= 57) || (c3 >= 65 && c3 <= 90) || (c3 >= 97 && c3 <= 122);
          return { type: 'int', val: ok3 ? 1n : 0n };
        }
        case 'isupper': {
          var c4 = Number(BigInt.asUintN(8, toBigInt(args[0], line)));
          return { type: 'int', val: (c4 >= 65 && c4 <= 90) ? 1n : 0n };
        }
        case 'islower': {
          var c5 = Number(BigInt.asUintN(8, toBigInt(args[0], line)));
          return { type: 'int', val: (c5 >= 97 && c5 <= 122) ? 1n : 0n };
        }
        case 'isspace': {
          var c6 = Number(BigInt.asUintN(8, toBigInt(args[0], line)));
          return { type: 'int', val: (c6 === 32 || (c6 >= 9 && c6 <= 13)) ? 1n : 0n };
        }
        case 'toupper': {
          var c7 = Number(BigInt.asUintN(8, toBigInt(args[0], line)));
          return { type: 'int', val: BigInt((c7 >= 97 && c7 <= 122) ? c7 - 32 : c7) };
        }
        case 'tolower': {
          var c8 = Number(BigInt.asUintN(8, toBigInt(args[0], line)));
          return { type: 'int', val: BigInt((c8 >= 65 && c8 <= 90) ? c8 + 32 : c8) };
        }

        // <cstring> & <string>
        case 'strlen': {
          var sl = args[0].type === 'string' ? args[0].val.length
            : (args[0].type === 'array' ? args[0].arr.readCString(0).length
              : (args[0].type === 'ptr' ? args[0].arr.readCString(args[0].offset).length : 0));
          return { type: 'ull', val: BigInt(sl) };
        }
        case 'strcmp': {
          var sc1 = args[0].type === 'string' ? args[0].val : args[0].arr.readCString(0);
          var sc2 = args[1].type === 'string' ? args[1].val : args[1].arr.readCString(0);
          return { type: 'int', val: sc1 === sc2 ? 0n : (sc1 < sc2 ? -1n : 1n) };
        }
        case 'strcpy': {
          var srcStr = args[1].type === 'string' ? args[1].val : args[1].arr.readCString(0);
          if (args[0].type === 'array') args[0].arr.writeCString(srcStr, line);
          return args[0];
        }
        case 'strcat': {
          var catStr = args[1].type === 'string' ? args[1].val : args[1].arr.readCString(0);
          if (args[0].type === 'array') {
            var curStr = args[0].arr.readCString(0);
            args[0].arr.writeCString(curStr + catStr, line);
          }
          return args[0];
        }
        case 'memset': {
          if (args[0].type === 'array') {
            args[0].arr.fillMemset(toBigInt(args[1], line));
          }
          return args[0];
        }

        case 'to_string': {
          var tv = args[0];
          if (isFloatType(tv.type)) return { type: 'string', val: formatFloatFixed(tv.val, 6) };
          return { type: 'string', val: toBigInt(tv, line).toString() };
        }
        case 'stoi':
        case 'atoi': {
          var sis = args[0].type === 'string' ? args[0].val : args[0].arr.readCString(0);
          var parsedI = parseInt(sis.trim(), args.length >= 3 ? Number(toBigInt(args[2], line)) : 10);
          if (Number.isNaN(parsedI)) throw new RuntimeError(line, 'stoi 无法将 "' + sis + '" 转换为整数');
          return { type: 'int', val: wrapInt(BigInt(parsedI), 'int') };
        }
        case 'stol':
        case 'stoll': {
          var sls = (args[0].type === 'string' ? args[0].val : args[0].arr.readCString(0)).trim();
          var mll = sls.match(/^[+-]?[0-9]+/);
          if (!mll) throw new RuntimeError(line, 'stoll 无法将 "' + sls + '" 转换为整数');
          return { type: 'll', val: wrapInt(BigInt(mll[0]), 'll') };
        }
        case 'stod':
        case 'stof':
        case 'atof': {
          var sds = args[0].type === 'string' ? args[0].val : args[0].arr.readCString(0);
          var parsedD = parseFloat(sds.trim());
          if (Number.isNaN(parsedD)) throw new RuntimeError(line, 'stod 无法将 "' + sds + '" 转换为浮点数');
          return { type: 'double', val: parsedD };
        }

        case 'sort': {
          execSortOrReverse(args, false, env, line);
          return { type: 'void', val: 0 };
        }
        case 'reverse': {
          execSortOrReverse(args, true, env, line);
          return { type: 'void', val: 0 };
        }

        case 'exit': {
          var exitCode = args.length >= 1 ? Number(toBigInt(args[0], line)) : 0;
          throw new ExitSignal(exitCode);
        }
      }

      throw new RuntimeError(line, '调用了未定义或不支持的函数 "' + (fnName || '') + '"');
    }

    function execSortOrReverse(args, isReverse, env, line) {
      if (args.length < 2) throw new RuntimeError(line, (isReverse ? 'reverse' : 'sort') + ' 需要起始和结束两个范围参数');
      var a0 = args[0];
      var a1 = args[1];

      // String iterators: sort(s.begin(), s.end()) / reverse(s.begin(), s.end())
      if (a0.type === 'strIter' && a1.type === 'strIter') {
        var curS = a0.ref.get().val;
        var l = Math.max(0, a0.offset);
        var r = Math.min(curS.length, a1.offset);
        var chars = curS.slice(l, r).split('');
        if (isReverse) chars.reverse();
        else chars.sort();
        a0.ref.set({ type: 'string', val: curS.slice(0, l) + chars.join('') + curS.slice(r) });
        return;
      }

      var arr = a0.type === 'array' ? a0.arr : (a0.type === 'ptr' ? a0.arr : null);
      var lIdx = a0.type === 'ptr' ? a0.offset : 0;
      var rIdx = a1.type === 'ptr' ? a1.offset : 0;
      if (!arr || lIdx > rIdx || lIdx < 0 || rIdx > arr.size) {
        throw new RuntimeError(line, (isReverse ? 'reverse' : 'sort') + ' 的数组区间参数越界或不匹配');
      }
      var slice = [];
      for (var i = lIdx; i < rIdx; i++) {
        slice.push(arr.getElemVal(i, line));
      }
      if (isReverse) {
        slice.reverse();
      } else {
        var cmpFnName = (args.length >= 3 && args[2].type === 'func') ? args[2].name : null;
        var userCmp = cmpFnName ? compiled.funcMap[cmpFnName] : null;
        slice.sort(function (x, y) {
          if (userCmp) {
            var res = callUserFuncDirect(userCmp, [x, y], line);
            return toBool(res) ? -1 : 1;
          }
          var lt = evalBinaryNumeric('<', x, y, line);
          if (lt.val !== 0n) return -1;
          var gt = evalBinaryNumeric('>', x, y, line);
          if (gt.val !== 0n) return 1;
          return 0;
        });
      }
      for (var j = 0; j < slice.length; j++) {
        arr.getElemRef(lIdx + j, line).set(slice[j]);
      }
    }

    function invokeUserFunction(fnDef, argNodes, callerEnv, callLine) {
      callDepth++;
      if (callDepth > 1500) {
        throw new RuntimeError(callLine, '运行时错误：函数递归层数过深（栈溢出），请检查递归退出条件');
      }
      tick(callLine);

      var fnEnv = new Env(globalEnv);
      for (var i = 0; i < fnDef.params.length; i++) {
        var param = fnDef.params[i];
        if (i < argNodes.length) {
          if (param.isRef) {
            var argRef = evalLValue(argNodes[i], callerEnv);
            fnEnv.define(param.name, { isRef: true, type: param.type, ref: argRef });
          } else {
            var argVal = evalExpr(argNodes[i], callerEnv);
            bindValueVar(fnEnv, param.name, param.isArray ? argVal.type : param.type, argVal, callLine);
          }
        } else if (param.defaultExpr) {
          var defV = evalExpr(param.defaultExpr, fnEnv);
          bindValueVar(fnEnv, param.name, param.type, defV, callLine);
        } else {
          throw new RuntimeError(callLine, '函数 "' + fnDef.name + '" 调用时传入的参数个数不足');
        }
      }

      try {
        for (var s = 0; s < fnDef.body.stmts.length; s++) {
          execStmt(fnDef.body.stmts[s], fnEnv);
        }
        return fnDef.returnType === 'void' ? { type: 'void', val: 0 } : defaultVal(fnDef.returnType);
      } catch (sig) {
        if (sig instanceof ReturnSignal) {
          if (fnDef.returnType === 'void' || !sig.value) {
            return { type: 'void', val: 0 };
          }
          return castValue(sig.value, fnDef.returnType, callLine);
        }
        throw sig;
      } finally {
        callDepth--;
      }
    }

    function callUserFuncDirect(fnDef, argValues, callLine) {
      callDepth++;
      if (callDepth > 1500) throw new RuntimeError(callLine, '函数递归层数过深');
      tick(callLine);
      var fnEnv = new Env(globalEnv);
      for (var i = 0; i < fnDef.params.length; i++) {
        bindValueVar(fnEnv, fnDef.params[i].name, fnDef.params[i].type, argValues[i], callLine);
      }
      try {
        for (var s = 0; s < fnDef.body.stmts.length; s++) {
          execStmt(fnDef.body.stmts[s], fnEnv);
        }
        return defaultVal(fnDef.returnType);
      } catch (sig) {
        if (sig instanceof ReturnSignal) {
          return sig.value ? castValue(sig.value, fnDef.returnType, callLine) : defaultVal(fnDef.returnType);
        }
        throw sig;
      } finally {
        callDepth--;
      }
    }

    function bindValueVar(env, name, varType, initialValue, line) {
      if (initialValue && (initialValue.type === 'array' || initialValue.type === 'ptr')) {
        var ptrCell = initialValue;
        env.define(name, {
          isRef: false,
          type: initialValue.type,
          cell: ptrCell,
          ref: {
            type: initialValue.type,
            get: function () { return ptrCell; },
            set: function (nv) { ptrCell = nv; }
          }
        });
        return;
      }
      var resolvedType = varType === 'auto' ? (initialValue ? initialValue.type : 'int') : varType;
      var cell = initialValue ? castValue(initialValue, resolvedType, line) : defaultVal(resolvedType);
      env.define(name, {
        isRef: false,
        type: resolvedType,
        cell: cell,
        ref: {
          type: resolvedType,
          get: function () { return cell; },
          set: function (nv) { cell.val = castValue(nv, resolvedType, line).val; }
        }
      });
    }

    // ---- Variable & Array Initialization ----

    function populateArrayBrace(arr, braceNode, env, line) {
      var items = braceNode.items;
      for (var i = 0; i < items.length && i < arr.size; i++) {
        var it = items[i];
        if (arr.kind === 'nested') {
          if (it.kind === 'BraceInit') {
            populateArrayBrace(arr.data[i], it, env, line);
          } else {
            arr.data[i].getElemRef(0, line).set(evalExpr(it, env));
          }
        } else {
          var v = it.kind === 'BraceInit'
            ? (it.items.length > 0 ? evalExpr(it.items[0], env) : defaultVal(arr.elemType))
            : evalExpr(it, env);
          arr.getElemRef(i, line).set(v);
        }
      }
    }

    function execVarDecl(stmt, env) {
      for (var i = 0; i < stmt.decls.length; i++) {
        var d = stmt.decls[i];
        tick(d.line);

        if (d.dims.length > 0) {
          var dimSizes = [];
          for (var di = 0; di < d.dims.length; di++) {
            if (d.dims[di] === null) {
              if (di === 0 && d.initKind === 'expr' && d.init.kind === 'Literal' && d.init.cppType === 'string') {
                dimSizes.push(d.init.value.length + 1);
              } else if (di === 0 && d.initKind === 'brace') {
                dimSizes.push(Math.max(1, d.init.items.length));
              } else {
                throw new CompileError(d.line, '第 ' + d.line + ' 行数组 "' + d.name + '" 缺少明确的长度大小');
              }
            } else {
              var szVal = evalExpr(d.dims[di], env);
              dimSizes.push(Number(toBigInt(szVal, d.line)));
            }
          }
          var cppArr = new CppArray(stmt.baseType, dimSizes, d.line, arrayTracker);
          if (d.initKind === 'brace') {
            populateArrayBrace(cppArr, d.init, env, d.line);
          } else if (d.initKind === 'expr') {
            var initE = evalExpr(d.init, env);
            if (stmt.baseType === 'char' && initE.type === 'string') {
              cppArr.writeCString(initE.val, d.line);
            }
          }
          var arrVal = { type: 'array', arr: cppArr };
          env.define(d.name, {
            isRef: false,
            type: 'array',
            cell: arrVal,
            ref: {
              type: 'array',
              get: function (aVal) { return function () { return aVal; }; }(arrVal),
              set: function () { throw new RuntimeError(d.line, '不能直接对整个数组名赋值'); }
            }
          });
        } else {
          var initVal = null;
          if (d.initKind === 'expr') {
            initVal = evalExpr(d.init, env);
          } else if (d.initKind === 'brace') {
            initVal = d.init.items.length > 0 ? evalExpr(d.init.items[0], env) : defaultVal(stmt.baseType);
          } else if (d.initKind === 'ctor') {
            if (stmt.baseType === 'string') {
              if (d.init.length === 0) initVal = { type: 'string', val: '' };
              else if (d.init.length === 1) initVal = castValue(evalExpr(d.init[0], env), 'string', d.line);
              else if (d.init.length === 2) {
                var repN = Number(toBigInt(evalExpr(d.init[0], env), d.line));
                var repC = castValue(evalExpr(d.init[1], env), 'char', d.line);
                initVal = { type: 'string', val: String.fromCharCode(Number(BigInt.asUintN(8, repC.val))).repeat(Math.max(0, repN)) };
              }
            } else {
              initVal = d.init.length > 0 ? evalExpr(d.init[0], env) : defaultVal(stmt.baseType);
            }
          }
          bindValueVar(env, d.name, stmt.baseType, initVal, d.line);
        }
      }
    }

    // ---- Statement Execution ----

    function execStmt(stmt, env) {
      if (!stmt || stmt.kind === 'Empty') return;
      tick(stmt.line);

      switch (stmt.kind) {
        case 'Block': {
          var blockEnv = new Env(env);
          for (var i = 0; i < stmt.stmts.length; i++) {
            execStmt(stmt.stmts[i], blockEnv);
          }
          return;
        }

        case 'VarDecl':
          execVarDecl(stmt, env);
          return;

        case 'ExprStmt':
          evalExpr(stmt.expr, env);
          return;

        case 'If': {
          var condV = evalExpr(stmt.cond, env);
          if (toBool(condV)) {
            execStmt(stmt.thenStmt, env);
          } else if (stmt.elseStmt) {
            execStmt(stmt.elseStmt, env);
          }
          return;
        }

        case 'Switch': {
          var targetV = evalExpr(stmt.expr, env);
          var swEnv = new Env(env);
          var matchIdx = -1;
          var defaultIdx = -1;
          for (var si = 0; si < stmt.items.length; si++) {
            var item = stmt.items[si];
            if (item.kind === 'CaseLabel') {
              var caseV = evalExpr(item.expr, swEnv);
              var eq = evalBinaryNumeric('==', targetV, caseV, item.line);
              if (eq.val !== 0n) {
                matchIdx = si;
                break;
              }
            } else if (item.kind === 'DefaultLabel') {
              defaultIdx = si;
            }
          }
          var startIdx = matchIdx !== -1 ? matchIdx : defaultIdx;
          if (startIdx === -1) return;
          try {
            for (var k = startIdx; k < stmt.items.length; k++) {
              if (stmt.items[k].kind === 'SwitchStmt') {
                execStmt(stmt.items[k].stmt, swEnv);
              }
            }
          } catch (sig) {
            if (sig instanceof BreakSignal) return;
            throw sig;
          }
          return;
        }

        case 'For': {
          var forEnv = new Env(env);
          if (stmt.init) {
            execStmt(stmt.init, forEnv);
          }
          while (true) {
            tick(stmt.line);
            if (stmt.cond) {
              var fc = evalExpr(stmt.cond, forEnv);
              if (!toBool(fc)) break;
            }
            try {
              execStmt(stmt.body, forEnv);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (!(sig instanceof ContinueSignal)) throw sig;
            }
            if (stmt.step) {
              evalExpr(stmt.step, forEnv);
            }
          }
          return;
        }

        case 'RangeFor': {
          var contRef = null;
          var contVal;
          try {
            contRef = evalLValue(stmt.container, env);
            contVal = contRef.get();
          } catch (_) {
            contVal = evalExpr(stmt.container, env);
          }
          if (contVal.type === 'string') {
            var strLen = contVal.val.length;
            for (var ri = 0; ri < strLen; ri++) {
              tick(stmt.line);
              var rfEnvS = new Env(env);
              if (stmt.isRef && contRef) {
                var elemRefS = (function (idx, sRef) {
                  return {
                    type: 'char',
                    get: function () {
                      return { type: 'char', val: BigInt.asIntN(8, BigInt(sRef.get().val.charCodeAt(idx))) };
                    },
                    set: function (nv) {
                      var curS = sRef.get().val;
                      var cCode = Number(BigInt.asUintN(8, castValue(nv, 'char', stmt.line).val));
                      sRef.set({ type: 'string', val: curS.slice(0, idx) + String.fromCharCode(cCode) + curS.slice(idx + 1) });
                    }
                  };
                })(ri, contRef);
                rfEnvS.define(stmt.varName, { isRef: true, type: 'char', ref: elemRefS });
              } else {
                var curCh = { type: 'char', val: BigInt.asIntN(8, BigInt((contRef ? contRef.get().val : contVal.val).charCodeAt(ri))) };
                bindValueVar(rfEnvS, stmt.varName, stmt.varType, curCh, stmt.varLine);
              }
              try {
                execStmt(stmt.body, rfEnvS);
              } catch (sig) {
                if (sig instanceof BreakSignal) break;
                if (!(sig instanceof ContinueSignal)) throw sig;
              }
            }
            return;
          }
          if (contVal.type === 'array') {
            var arrC = contVal.arr;
            for (var ai = 0; ai < arrC.size; ai++) {
              tick(stmt.line);
              var rfEnvA = new Env(env);
              if (stmt.isRef) {
                var elemRefA = arrC.getElemRef(ai, stmt.line);
                rfEnvA.define(stmt.varName, { isRef: true, type: elemRefA.type, ref: elemRefA });
              } else {
                bindValueVar(rfEnvA, stmt.varName, stmt.varType, arrC.getElemVal(ai, stmt.line), stmt.varLine);
              }
              try {
                execStmt(stmt.body, rfEnvA);
              } catch (sig) {
                if (sig instanceof BreakSignal) break;
                if (!(sig instanceof ContinueSignal)) throw sig;
              }
            }
            return;
          }
          throw new RuntimeError(stmt.line, '范围 for 循环只能遍历 string 字符串或数组');
        }

        case 'While': {
          while (true) {
            tick(stmt.line);
            var wc = evalExpr(stmt.cond, env);
            if (!toBool(wc)) break;
            try {
              execStmt(stmt.body, env);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (!(sig instanceof ContinueSignal)) throw sig;
            }
          }
          return;
        }

        case 'DoWhile': {
          do {
            tick(stmt.line);
            try {
              execStmt(stmt.body, env);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (!(sig instanceof ContinueSignal)) throw sig;
            }
          } while (toBool(evalExpr(stmt.cond, env)));
          return;
        }

        case 'Break':
          throw new BreakSignal();

        case 'Continue':
          throw new ContinueSignal();

        case 'Return': {
          var retV = stmt.expr ? evalExpr(stmt.expr, env) : null;
          throw new ReturnSignal(retV);
        }
      }
    }

    // ---- Run Program: Globals -> main() ----
    try {
      for (var gi = 0; gi < compiled.ast.globals.length; gi++) {
        execVarDecl(compiled.ast.globals[gi], globalEnv);
      }

      var mainDef = compiled.funcMap.main;
      var retVal = invokeUserFunction(mainDef, [], globalEnv, mainDef.line);
      var retCode = retVal && isIntegralType(retVal.type) ? Number(retVal.val) : 0;
      var elapsed = Math.max(0, Math.round((nowMs() - t0) * 100) / 100);

      return {
        status: 'OK',
        stdout: coutState.buf,
        error: null,
        line: null,
        steps: steps,
        timeMs: elapsed,
        returnCode: retCode
      };
    } catch (err) {
      var elapsedErr = Math.max(0, Math.round((nowMs() - t0) * 100) / 100);
      if (err instanceof ExitSignal) {
        return {
          status: 'OK',
          stdout: coutState.buf,
          error: null,
          line: null,
          steps: steps,
          timeMs: elapsedErr,
          returnCode: err.code
        };
      }
      if (err instanceof TLEError) {
        return {
          status: 'TLE',
          stdout: coutState.buf,
          error: err.message,
          line: err.line || null,
          steps: steps,
          timeMs: elapsedErr,
          returnCode: -1
        };
      }
      if (err instanceof RuntimeError) {
        return {
          status: 'RE',
          stdout: coutState.buf,
          error: err.message,
          line: err.line || null,
          steps: steps,
          timeMs: elapsedErr,
          returnCode: -1
        };
      }
      if (err instanceof CompileError) {
        return {
          status: 'CE',
          stdout: '',
          error: err.message,
          line: err.line || 1,
          steps: 0,
          timeMs: elapsedErr,
          returnCode: -1
        };
      }
      return {
        status: 'RE',
        stdout: coutState.buf,
        error: '运行时异常：' + (err && err.message ? err.message : String(err)),
        line: null,
        steps: steps,
        timeMs: elapsedErr,
        returnCode: -1
      };
    }
  }

  // ============================================================================
  // 8. Output Comparison & Multi-Testcase Grading Engine
  // ============================================================================

  function normalizeOiOutput(text) {
    var str = String(text === undefined || text === null ? '' : text)
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n');
    var lines = str.split('\n');
    for (var i = 0; i < lines.length; i++) {
      lines[i] = lines[i].replace(/[ \t]+$/g, '');
    }
    while (lines.length > 0 && lines[lines.length - 1] === '') {
      lines.pop();
    }
    return lines.join('\n');
  }

  function compareOutput(actual, expected) {
    return normalizeOiOutput(actual) === normalizeOiOutput(expected);
  }

  function checkSyntax(sourceCode) {
    var compiled = compileSource(sourceCode);
    return {
      ok: compiled.ok,
      errors: compiled.errors
    };
  }

  function run(sourceCode, stdinString, options) {
    var t0 = nowMs();
    var compiled = compileSource(sourceCode);
    if (!compiled.ok) {
      var firstErr = compiled.errors[0] || { line: 1, message: '代码编译错误' };
      return {
        status: 'CE',
        stdout: '',
        error: firstErr.message,
        line: firstErr.line || 1,
        steps: 0,
        timeMs: Math.max(0, Math.round((nowMs() - t0) * 100) / 100),
        returnCode: -1
      };
    }
    return executeCompiled(compiled, stdinString, options);
  }

  function shortPreview(str) {
    var norm = normalizeOiOutput(str);
    if (!norm) return '（无输出）';
    var oneLine = norm.replace(/\n/g, ' ↵ ');
    return oneLine.length > 36 ? oneLine.slice(0, 36) + '...' : oneLine;
  }

  function buildDiagnosis(status, passed, total, score, maxScore, cases, compileError) {
    if (status === 'EMPTY') {
      return '还没有编写解题代码哦！请先在 int main() 里写下读取输入、计算与输出的 C++ 语句。';
    }
    if (status === 'CE') {
      return '编译未通过：' + (compileError || '请根据报错行号检查标点符号与语法');
    }
    if (status === 'AC') {
      return '太棒啦！全部 ' + total + ' 个测试点 100% 通过，稳稳拿下满分 ' + maxScore + ' 分！';
    }

    var firstFail = null;
    var allEmptyOut = true;
    for (var i = 0; i < cases.length; i++) {
      if (normalizeOiOutput(cases[i].actual) !== '') allEmptyOut = false;
      if (!firstFail && cases[i].status !== 'AC') firstFail = cases[i];
    }

    if (status === 'TLE') {
      return '运行超时（可能陷入了死循环）：' + (firstFail && firstFail.error ? firstFail.error : '请检查 while / for 循环里的变量是否有向结束条件更新。');
    }
    if (status === 'RE') {
      return '运行时出错：' + (firstFail && firstFail.error ? firstFail.error : '请检查是否有除以 0 或数组下标越界。');
    }
    if (status === 'WA' && allEmptyOut) {
      return '程序运行结束但没有任何输出（0/' + total + ' 通过），请检查是不是忘了写 cout 或 printf 输出结果！';
    }

    var prefix = status === 'PARTIAL'
      ? '拿到部分分 ' + score + '/' + maxScore + ' 分（通过 ' + passed + '/' + total + ' 个测试点）！'
      : '答案不正确（0/' + total + ' 个测试点通过）。';

    if (!firstFail) return prefix;

    var tagName = '测试点 #' + firstFail.index + (firstFail.label ? '（' + firstFail.label + '）' : '');
    if (firstFail.status === 'TLE') {
      return prefix + '在' + tagName + '触发了死循环超时，请重点检查特殊边界输入（如 0）下循环能否正常退出。';
    }
    if (firstFail.status === 'RE') {
      return prefix + '在' + tagName + '发生了运行错误：' + (firstFail.error || '请检查除以 0 或越界');
    }

    // Check decimal formatting mismatch hint (e.g. expected "21.00" vs actual "21")
    var expNorm = normalizeOiOutput(firstFail.expected);
    var actNorm = normalizeOiOutput(firstFail.actual);
    if (/\.\d+$/.test(expNorm) && !/\.\d+$/.test(actNorm) && Math.abs(parseFloat(expNorm) - parseFloat(actNorm)) < 1e-6) {
      return prefix + tagName + '数值算对了，但小数位数格式不符（期望 "' + shortPreview(expNorm) + '"，实际输出 "' + shortPreview(actNorm) + '"），请检查 fixed << setprecision(k) 或 printf("%.kf")！';
    }

    if (firstFail.isEdge || String(firstFail.input || '').trim() === '0') {
      return prefix + '常规数据思路不错，但在边界' + tagName + '未通过（期望 "' + shortPreview(expNorm) + '"，你的输出 "' + shortPreview(actNorm) + '"），请检查 0 值特判、相等并列条件或 long long 防溢出！';
    }

    return prefix + '首个未通过的是' + tagName + '：期望输出 "' + shortPreview(expNorm) + '"，你的输出为 "' + shortPreview(actNorm) + '"，请对照题意检查分支条件与整除/小数除法。';
  }

  function grade(sourceCode, testCases, options) {
    var opts = options || {};
    var maxScore = (opts.maxScore !== undefined && opts.maxScore !== null) ? Number(opts.maxScore) : 25;
    var maxSteps = (opts.maxSteps !== undefined && opts.maxSteps !== null) ? Number(opts.maxSteps) : 300000;
    var list = Array.isArray(testCases) ? testCases : [];
    var total = list.length;

    // 1. Completely empty source code
    if (!sourceCode || !String(sourceCode).trim()) {
      var emptyCases = list.map(function (tc, idx) {
        return {
          index: idx + 1,
          label: tc.label || ('测试点 #' + (idx + 1)),
          isEdge: Boolean(tc.isEdge),
          status: 'WA',
          input: String(tc.input === undefined ? '' : tc.input),
          expected: String(tc.expected === undefined ? '' : tc.expected),
          actual: '',
          error: '尚未填写代码',
          timeMs: 0
        };
      });
      return {
        status: 'EMPTY',
        score: 0,
        maxScore: maxScore,
        passed: 0,
        total: total,
        compileError: null,
        diagnosis: buildDiagnosis('EMPTY', 0, total, 0, maxScore, emptyCases, null),
        cases: emptyCases
      };
    }

    // 2. Compile once
    var compiled = compileSource(sourceCode);
    if (!compiled.ok) {
      var ceMsg = compiled.errors.map(function (e) { return e.message; }).join('；');
      var ceCases = list.map(function (tc, idx) {
        return {
          index: idx + 1,
          label: tc.label || ('测试点 #' + (idx + 1)),
          isEdge: Boolean(tc.isEdge),
          status: 'CE',
          input: String(tc.input === undefined ? '' : tc.input),
          expected: String(tc.expected === undefined ? '' : tc.expected),
          actual: '',
          error: ceMsg,
          timeMs: 0
        };
      });
      return {
        status: 'CE',
        score: 0,
        maxScore: maxScore,
        passed: 0,
        total: total,
        compileError: ceMsg,
        diagnosis: buildDiagnosis('CE', 0, total, 0, maxScore, ceCases, ceMsg),
        cases: ceCases
      };
    }

    // 3. Untouched starter main skeleton with no executable user logic
    if (compiled.isEmptySkeleton) {
      var skelCases = list.map(function (tc, idx) {
        return {
          index: idx + 1,
          label: tc.label || ('测试点 #' + (idx + 1)),
          isEdge: Boolean(tc.isEdge),
          status: 'WA',
          input: String(tc.input === undefined ? '' : tc.input),
          expected: String(tc.expected === undefined ? '' : tc.expected),
          actual: '',
          error: '尚未编写解题代码',
          timeMs: 0
        };
      });
      return {
        status: 'EMPTY',
        score: 0,
        maxScore: maxScore,
        passed: 0,
        total: total,
        compileError: null,
        diagnosis: '当前还是未改动的初始空框架哦！请先在 main() 里写下你的解题代码再交卷。',
        cases: skelCases
      };
    }

    // 4. Execute each test case in an isolated runtime state
    var passed = 0;
    var hasTLE = false;
    var hasRE = false;
    var cases = [];

    for (var i = 0; i < total; i++) {
      var tc = list[i];
      var inputStr = String(tc.input === undefined ? '' : tc.input);
      var expectedStr = String(tc.expected === undefined ? '' : tc.expected);
      var res = executeCompiled(compiled, inputStr, { maxSteps: maxSteps });

      var cStatus;
      var cErr = res.error;
      if (res.status === 'OK') {
        if (compareOutput(res.stdout, expectedStr)) {
          cStatus = 'AC';
          passed++;
        } else {
          cStatus = 'WA';
        }
      } else {
        cStatus = res.status;
        if (cStatus === 'TLE') hasTLE = true;
        if (cStatus === 'RE') hasRE = true;
      }

      cases.push({
        index: i + 1,
        label: tc.label || ('测试点 #' + (i + 1)),
        isEdge: Boolean(tc.isEdge),
        status: cStatus,
        input: inputStr,
        expected: expectedStr,
        actual: res.stdout,
        error: cErr,
        timeMs: res.timeMs
      });
    }

    var score = 0;
    var overallStatus;
    if (total > 0 && passed === total) {
      score = maxScore;
      overallStatus = 'AC';
    } else if (passed > 0) {
      score = Math.round((passed / total) * maxScore * 10) / 10;
      overallStatus = 'PARTIAL';
    } else {
      score = 0;
      if (hasTLE) overallStatus = 'TLE';
      else if (hasRE) overallStatus = 'RE';
      else overallStatus = 'WA';
    }

    return {
      status: overallStatus,
      score: score,
      maxScore: maxScore,
      passed: passed,
      total: total,
      compileError: null,
      diagnosis: buildDiagnosis(overallStatus, passed, total, score, maxScore, cases, null),
      cases: cases
    };
  }

  var GespCppJudge = {
    version: '1.0.0',
    checkSyntax: checkSyntax,
    compareOutput: compareOutput,
    run: run,
    grade: grade
  };

  if (typeof window !== 'undefined') window.GespCppJudge = GespCppJudge;
  if (typeof module !== 'undefined' && module.exports) module.exports = GespCppJudge;
})();
